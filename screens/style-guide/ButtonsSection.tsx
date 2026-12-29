"use client";

import { Button, type ButtonProps } from "@mui/material";
import { useState } from "react";
import { ActionIconButton } from "@/shared/ui/ActionIconButton";
import { CalculatorIcon, DeleteIcon, EditIcon, HeartIcon, ListIcon } from "@/shared/ui/icons";
import { GuideSection, Row } from "./GuideSection";

const LOOKS: { text: string; look: ButtonProps }[] = [
    { text: "Add a recipe", look: { variant: "contained" } },
    { text: "Sign in", look: { variant: "contained", size: "large" } },
    { text: "Save to list", look: { variant: "contained", color: "secondary" } },
    { text: "One more", look: { variant: "outlined" } },
    { text: "Cook", look: { variant: "text" } },
];

export function ButtonsSection() {
    const [isFavorite, setIsFavorite] = useState(true);

    return (
        <GuideSection title="Buttons">
            {LOOKS.map(({ text, look }) => (
                <Row key={text}>
                    <Button {...look}>{text}</Button>
                    <Button {...look} loading>
                        {text}
                    </Button>
                    <Button {...look} disabled>
                        {text}
                    </Button>
                </Row>
            ))}
            <Row>
                <Button startIcon={<ListIcon />}>To list</Button>
                <ActionIconButton label="Edit Carrot">
                    <EditIcon />
                </ActionIconButton>
                <ActionIconButton label="Calculator" isOn>
                    <CalculatorIcon />
                </ActionIconButton>
                <ActionIconButton label="Delete Carrot" color="error">
                    <DeleteIcon />
                </ActionIconButton>
                <ActionIconButton
                    label="Favorite"
                    isOn={isFavorite}
                    onClick={() => setIsFavorite(!isFavorite)}
                >
                    <HeartIcon filled={isFavorite} />
                </ActionIconButton>
            </Row>
        </GuideSection>
    );
}
