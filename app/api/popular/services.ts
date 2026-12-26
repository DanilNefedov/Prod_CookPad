import mongoose, { PipelineStage } from "mongoose";
import RecipePopularConfig from "@/app/models/popular-config";
import User from "@/app/models/user";
import { PatchPopularDTO, PostPopularDTO } from "./schema";
import { fromBig, LAMBDA, SCALE, toBig, TRUST_THRESHOLD, VIEWS_SMOOTH } from "./constants";
import { UserHistoryMulti } from "@/app/(main)/popular/types";

interface UserMultiplier {
    id: string;
    category: string;
    multiplier: number[];
    history_length_average: number;
}

interface UserHistoryMultiAL extends UserHistoryMulti{
    _id?:string
}


export async function incrementPopularViews({ config_id }: PatchPopularDTO) {
    return RecipePopularConfig.findOneAndUpdate(
        { _id: config_id, is_deleted: false },
        { $inc: { views: 1 } },
        { returnDocument: "after" }
    );
}



// Algorithm for popular config replacement:
//
// 1) Calculate average for the new config (history_length_average = 1)
//
// 2) Pick the weakest config from the old popular_config:
//    a) If there are configs with history_length_average < 50,
//       consider ONLY those (low-trust configs)
//    b) Otherwise, consider all configs
//
// 3) When calculating averages:
//    - If history_length_average < 50 → treat history as 1 (low trust, no strong influence)
//    - If history_length_average >= 50 → use full history (high trust)
//
// 4) Adjust the weakest average based on its real history:
//    - more history → more trust → higher adjusted average (log-based boost)
//
// 5) If new average >= adjusted weakest average → replace it
//    Otherwise → do nothing



function averageCalc({
    multiplier,
    history_length_average,
}: {
    multiplier: number[];
    history_length_average: number;
}): number {
    if (!multiplier || multiplier.length === 0 || history_length_average === 0) {
        return multiplier?.[0] ?? 0;
    }

    const oldAvg = toBig(multiplier[0]);
    const oldCount = BigInt(history_length_average);

    const tail = multiplier.slice(1).map(toBig);
    const sumTail = tail.reduce((a, b) => a + b, 0n);

    const totalSum = oldAvg * oldCount + sumTail;
    const totalCount = oldCount + BigInt(tail.length);

    const newAvg = fromBig(totalSum / totalCount);

    return newAvg;
}

function buildUserWeights(userList: UserMultiplier[]) {
    const map = new Map<string, number>();

    for (const u of userList) {
        if (!u.multiplier || !Array.isArray(u.multiplier) || u.multiplier.length === 0) {
            map.set(u.category, 0);
            continue;
        }

        if (u.history_length_average > TRUST_THRESHOLD) {
            const avgValue = averageCalc({
                multiplier: u.multiplier,
                history_length_average: u.history_length_average,
            });
            map.set(u.category, avgValue);
        } else {
            const avgValue = averageCalc({ multiplier: u.multiplier, history_length_average: 1 });
            map.set(u.category, avgValue);
        }
    }

    return map;
}

function computeCategoryMatch(itemCategories: string[], weights: Map<string, number>) {
    const recipeLen = itemCategories.length;

    if (recipeLen === 0) {
        return {
            matchCoef: 0n,
            avgUserCoef: toBig(0.01),
        };
    }

    const recipeLenBig = toBig(recipeLen);

    let matches = 0n; // PURE number of matches
    let coefSum = 0n;

    for (const cat of itemCategories) {
        const w = weights.get(cat);
        if (w !== undefined) {
            matches += SCALE;
            coefSum += toBig(w); // category weight
        }
    }

    if (matches === 0n) {
        return {
            matchCoef: 0n,
            avgUserCoef: toBig(0.01),
        };
    }

    // r = matches / recipeLen
    const r = (matches * SCALE) / recipeLenBig;

    // preference(r) = r * (1 - λ * r)
    const noisePreference = (r * (SCALE - (LAMBDA * r) / SCALE)) / SCALE;

    // average weight of matching categories
    const avgUserCoef = (coefSum * SCALE) / matches;

    return {
        matchCoef: noisePreference,
        avgUserCoef,
    };
}

// Video/recipe impact based on interactions
function recipeImpactBig(item: any, categoryStrengthBig: bigint): number {
    const { comments, likes, saves, views, fully } = item;

    if (views === 0) return fromBig(categoryStrengthBig);

    const viewsBig = toBig(views);
    const likesBig = toBig(likes);
    const commentsBig = toBig(comments);
    const savesBig = toBig(saves);
    const fullyBig = toBig(fully);

    // newFully = fully + 1
    const newFullyBig = fullyBig + SCALE;

    // coefLikes = 1 + likes / views
    const coefLikesBig = SCALE + (likesBig * SCALE) / (viewsBig + VIEWS_SMOOTH);

    // coefComm = 1 + comments / views
    const coefCommBig = SCALE + (commentsBig * SCALE) / (viewsBig + VIEWS_SMOOTH);

    // coefSaves = 1 + saves / views
    const coefSavesBig = SCALE + (savesBig * SCALE) / (viewsBig + VIEWS_SMOOTH);

    // interactionScore = (coefLikes + coefComm + coefSaves + newFully) / 4
    const sumBig = coefLikesBig + coefCommBig + coefSavesBig + newFullyBig;
    const interactionScoreBig = sumBig / 4n;

    // finalScore = interactionScore * categoryStrength
    const finalScoreBig = (interactionScoreBig * categoryStrengthBig) / SCALE;

    return fromBig(finalScoreBig);
}

function rankRecipes(list: any[], userWeights: Map<string, number> | null, finalLimit: number) {
    const stage1: { item: any; categoryStrength: bigint }[] = [];
    const hasUserWeights = userWeights && userWeights.size > 0;

    for (const item of list) {
        let matchCoefBig = SCALE; // 1.0 in bigint
        let avgUserCoefBig = SCALE; // 1.0 in bigint

        if (hasUserWeights) {
            const { matchCoef, avgUserCoef } = computeCategoryMatch(
                item.categories || [],
                userWeights
            );

            matchCoefBig = matchCoef; // ratio of matches between user categories and recipes
            avgUserCoefBig = avgUserCoef; // how strong the weights of the matching tags are.
        }

        // categoryStrength = matchCoef * avgUserCoef
        const categoryStrengthBig = (matchCoefBig * avgUserCoefBig) / SCALE;

        stage1.push({ item, categoryStrength: categoryStrengthBig });
    }

    stage1.sort((a, b) => {
        if (a.categoryStrength > b.categoryStrength) return -1;
        if (a.categoryStrength < b.categoryStrength) return 1;
        return 0;
    });

    const top = stage1.slice(0, 120);

    const stage2 = top.map((entry) => {
        const finalScore = recipeImpactBig(entry.item, entry.categoryStrength);
        return { item: entry.item, finalScore };
    });

    stage2.sort((a, b) => b.finalScore - a.finalScore);

    return stage2.slice(0, finalLimit).map((x) => x.item);
}

export async function buildPopularResponse({
    connection_id,
    count,
    getAllIds,
}: PostPopularDTO) {
    const userData = await User.findOne({ connection_id }).select("popular_config");
    if (!userData?.popular_config) {
        return { error: "USER_CONFIG_NOT_FOUND" as const };
    }

    let userWeights: Map<string, number> | null = null;
    if (userData.popular_config.length > 0) {
        userWeights = buildUserWeights(userData.popular_config);
    }

    const formattedGetAllIds =
        getAllIds !== null && getAllIds !== undefined
            ? getAllIds.map((id: string) => new mongoose.Types.ObjectId(id))
            : [];

    const totalDocsCount = await RecipePopularConfig.countDocuments();

    let matchStage: PipelineStage[] = [];
    if (formattedGetAllIds.length < totalDocsCount) {
        matchStage = [{ $match: { _id: { $nin: formattedGetAllIds } } }];
    }

    const list = await RecipePopularConfig.aggregate([
        { $match: { is_deleted: false } },
        ...matchStage,
        { $sample: { size: 200 } },
    ]);

    const result = rankRecipes(list, userWeights, count);

    const filtered = result.filter((item) => {
        if (!item) return false;
        if (!getAllIds) return true;
        return !getAllIds.includes(item._id.toString());
    });

    if (filtered.length === 0) {
        return { data: null };
    }

    return { data: filtered };
}







// Algorithm for popular config replacement:
//
// 1) Calculate average for the new config (history_length_average = 1)
//
// 2) Select candidate configs for replacement:
//    a) If there are configs with history_length_average < 50,
//       consider ONLY those (they are less trusted)
//    b) Otherwise, consider all configs
//
// 3) For candidate configs:
//    - If history_length_average < 50 → treat history as 1 (low trust)
//    - If history_length_average >= 50 → use full history
//    → pick the config with the lowest resulting average
//
// 4) Adjust the weakest average using its real history:
//    - more history → higher trust → higher adjusted average (log-based boost)
//
// 5) If new average >= adjusted weakest average → replace it
//    Otherwise → do nothing




function averageCalcHistory({ multiplier, history_length_average }: { multiplier: number[], history_length_average: number }): number  {
    const len = multiplier?.length ?? 0;

    if (len === 0 || history_length_average === 0) {
        return multiplier?.[0] ?? 0;
    }

    let totalSum = toBig(multiplier[0]) * BigInt(history_length_average);
    let totalCount = BigInt(history_length_average);

    for (let i = 1; i < len; i++) {
        totalSum += toBig(multiplier[i]);
        totalCount += 1n;
    }

    return fromBig(totalSum / totalCount);
}

function shouldReplace({ old_popular_config, newConfig }:{old_popular_config:UserHistoryMultiAL[], newConfig:UserHistoryMultiAL}) {
    const { weakest, weakestAvg } = pickWeakestConfig(old_popular_config);

    const newAvg = averageCalcHistory({
        multiplier: newConfig.multiplier,
        history_length_average: 1
    });

    const adjustedWeakestAvg = adjustedWeakestAverage(
        weakestAvg,
        weakest.history_length_average
    );

    return {
        replace: newAvg >= adjustedWeakestAvg,
        weakestId: weakest._id,
    };
}

function adjustedWeakestAverage(avg:number, history:number) {
    if (history <= 1) return avg; 

    const trust = Math.log(history) / (1 + Math.log(history));

    const MAX_BOOST = 0.3; 

    return avg + trust * MAX_BOOST;
}


function pickWeakestConfig(old_popular_config:UserHistoryMultiAL[]) {
    const trusted = old_popular_config.filter(
        c => c.history_length_average < TRUST_THRESHOLD
    );

    const pool = trusted.length > 0 ? trusted : old_popular_config;

    let weakest = pool[0];
    let weakestAvg = averageCalcHistory({
        multiplier: weakest.multiplier,
        history_length_average: weakest.history_length_average < TRUST_THRESHOLD ? 1 : weakest.history_length_average
    });

    for (let i = 1; i < pool.length; i++) {
        const c = pool[i];
        const avg = averageCalcHistory({
            multiplier: c.multiplier,
            history_length_average: c.history_length_average < TRUST_THRESHOLD ? 1 : c.history_length_average
        });

        if (avg < weakestAvg) {
            weakest = c;
            weakestAvg = avg;
        }
    }
    return { weakest, weakestAvg };
}

// Change category entry to id 
function normalizeCategory(value: string) {
    return value.trim();
}



export function categoryUser(popular_config: UserHistoryMultiAL[], action: boolean, coef: number, categories: string[]) {
    const MAX_LENGTH = 50
    const delta = action ? -coef : coef;

    // If empty, create a new object 
    if (!popular_config || popular_config.length === 0) {
        return categories.map((category) => ({
            category,
            history_length_average: 1,
            multiplier: [delta],
        }));
    }

    const categoryIndex = new Map();
    for (let i = 0; i < popular_config.length; i++) {
        categoryIndex.set(normalizeCategory(popular_config[i].category), i);
    }

    const result = [...popular_config];

    for (const rawCategory of categories) {
        const category = normalizeCategory(rawCategory);
        const idx = categoryIndex.get(category);

        // Category found
        if (idx !== undefined) {
            const item = result[idx];

            if (item.multiplier.length < MAX_LENGTH) {
                item.multiplier.push(delta);
                item.history_length_average += 1;
            } else {
                const avg = averageCalcHistory({
                    multiplier: item.multiplier,
                    history_length_average: item.history_length_average,
                });

                // DONT CHANGE THE LOCATION FOR THE avg CONST
                item.multiplier[0] = avg;
                item.multiplier.length = 1;
                item.multiplier.push(delta);

                item.history_length_average += 1;
            }

            continue;
        }

        // Category NOT found
        const newConfig: UserHistoryMultiAL = {
            category,
            history_length_average: 1,
            multiplier: [delta],
        };

        // There is free space - just push
        if (result.length < MAX_LENGTH) {
            result.push(newConfig);
            categoryIndex.set(category, result.length - 1);
            continue;
        }

        // No free space - try to replace weakest
        const { replace, weakestId } = shouldReplace({
            old_popular_config: result,
            newConfig,
        });

        // // if (!replace || !weakestId) continue;
        if (!replace) continue;

        // Replace the weakest one
        for (let i = 0; i < result.length; i++) {
            if (String(result[i]._id) === String(weakestId)) {
                result[i] = newConfig;
                categoryIndex.set(category, i);
                break;
            }
        }
    }

    return result;
}
