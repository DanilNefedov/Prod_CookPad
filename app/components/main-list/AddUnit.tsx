import { bgSlotsNewUnit, btnsListUnitHover, hoverItem, inputAmountNewUnit, inputChoiceNewUnit, modalContainer, modalInputButton, modalInputButtonsBox, 
    modalInputContainer, modalTextNewUnit, styleBtnsAdaptiveMenu } from "@/app/(main)/(main-list)/styles";
import { useAppDispatch, useAppSelector } from "@/state/hook";
import { Autocomplete, Box, Button, ListItem, Modal, TextField, Typography, useMediaQuery } from "@mui/material";
import { usePathname } from "next/navigation";
import { ChangeEvent, memo, useState } from "react";
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import { evaluate } from "mathjs";
import { addNewUnit } from "@/state/slices/list-slice";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import { handleAmountChange } from "../../helpers/input-unit";
import { newUnitListRecipe } from "@/state/slices/list-recipe-slice";
import { autoCompliteItems, autocompliteMenuItem, paperMenu } from "@/app/(main)/new-recipe/style";
import { centerFlexBlock } from "@/app/styles";

interface Props {
    ingredient_id:string 
    recipe_id?:string
}


const AddNewUnit = memo(({ingredient_id, recipe_id}:Props) => { 

    const [open, setOpen] = useState<boolean>(false)
    const userStore = useAppSelector(state => state.user)
    const id = userStore?.user?.connection_id

    const ingredient_name = useAppSelector(state =>
        recipe_id ? state.listRecipe.ingredients[ingredient_id]?.name : state.list.ingredients[ingredient_id]?.name
    );
    
    const ingredient_list = useAppSelector(state =>
        recipe_id ? state.listRecipe.ingredients[ingredient_id]?.list : state.list.ingredients[ingredient_id]?.list
    );


    const dispatch = useAppDispatch()
    const [amount, setAmount] = useState<string>('0')
    const [unit, setUnit] = useState<string>('');
    const pathName = usePathname()
    const isSmallScreen = useMediaQuery("(max-width:1150px)");


    function handleAmount(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const formattedValue = handleAmountChange(e.target.value)

        setAmount(formattedValue);
    }

    
    function confirmAmount(ingredient_id: string) {
        if (id === "" || amount.trim() === '' || amount === '0' || unit.trim() === '') {
            setAmount('0')
            setUnit('')
            return
        };

        const numericAmount = evaluate(amount);

        const newUnit = {
            shop_unit: false,
            choice: unit,
            amount: numericAmount,
        }
        
        if (pathName === '/list') {
            setOpen(false)
            dispatch(addNewUnit({ ingredient_id, new_unit: newUnit }))
        }else if(pathName === '/list-recipe' && recipe_id){
            setOpen(false)
            dispatch(newUnitListRecipe({connection_id: id, ingredient_id, updated_unit: newUnit, _id:recipe_id}))
        }
        setAmount('0')
        setUnit('')
    }

    return (
        <>
            <Button 
                onClick={() => { setOpen(true)}} 
                sx={isSmallScreen ? [btnsListUnitHover, styleBtnsAdaptiveMenu, {
                    bgcolor:`${pathName === '/list-recipe' ? 'background.paper' : 'background.default'}`,
                    color:'parimary.dark'
                }] : [btnsListUnitHover,{
                    bgcolor:`${pathName === '/list-recipe' ? 'background.default' : 'background.paper'}`,
                    color:'text.primary'
                }]}
                
            >
                <AddCircleOutlineIcon></AddCircleOutlineIcon>
                {isSmallScreen ? <span>New</span> : <></>}

            </Button>
            <Modal
                open={open}
                // open
                onClose={() => {
                    setOpen(false)
                    setAmount('0')
                }}
            >
                <Box sx={modalContainer}>
                    <Typography sx={modalTextNewUnit}>Add a new Unit to {ingredient_name}</Typography>
                    <Box sx={[modalInputContainer, centerFlexBlock]}>
                        <TextField
                            onKeyDown={(e) => {
                                if (['-', '+', 'e'].includes(e.key)) {
                                    e.preventDefault();
                                }
                            }}
                            value={amount}
                            onChange={(e) => handleAmount(e)}
                            sx={inputAmountNewUnit}
                        ></TextField>
                        <Autocomplete
                            freeSolo
                            options={ingredient_list}
                            sx={[autoCompliteItems, inputChoiceNewUnit]}//weightItemList
                            slotProps={{
                                popper: {
                                    sx: [paperMenu, bgSlotsNewUnit]
                                },

                            }}
                            renderOption={(props, option) => {
                                return (
                                    <ListItem 
                                    {...props} 
                                    key={option} 
                                    sx={[autocompliteMenuItem, hoverItem]}
                                    >
                                        {option}
                                    </ListItem>

                                )
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Units"
                                    variant="outlined"
                                    autoComplete="off"
                                    slotProps={{
                                        ...params.slotProps,
                                        inputLabel: {
                                            ...params.slotProps.inputLabel,
                                            sx: {
                                                top:'1px',
                                                fontSize: '16px',
                                                lineHeight: '18px',
                                            },
                                        },
                                    }}
                                />
                            )}
                            onInputChange={(event, newValue) => {
                                setUnit(newValue);
                            }}
                            value={unit}
                        />

                        <Box sx={modalInputButtonsBox}>
                            <Button 
                                onClick={() => confirmAmount(ingredient_id)}
                                color="blackBtn"
                                sx={modalInputButton}                            
                            >
                                <CheckIcon sx={{ color: 'text.disabled' }}></CheckIcon>
                            </Button>
                            <Button 
                                onClick={() => { setOpen(false)}}
                                color="blackBtn"
                                sx={modalInputButton}
                            >
                                <ClearIcon sx={{ color: 'text.disabled' }}></ClearIcon>
                            </Button>
                        </Box>

                    </Box>

                </Box>

            </Modal>
        </>
    )
}, (prevProps, nextProps) => {
    
    return prevProps.ingredient_id === nextProps.ingredient_id && 
    prevProps.recipe_id === nextProps.recipe_id
})


AddNewUnit.displayName = "AddNewUnit"


export default AddNewUnit