export async function fetchLocationSuggestions(input: string) {
    try {
        const response = await fetch(`/api/ingredients?input=${encodeURIComponent(input)}`);
        if (!response.ok) {
            console.error('Server Error!');
            return [];
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}
