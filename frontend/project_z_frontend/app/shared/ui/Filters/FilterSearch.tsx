import SearchBar from "~/shared/ui/SearchBar";
import { FilterSection, type FilterVariant } from "./FilterSection";

interface FilterSearchProps {
    value: string;
    onSearch: (query: string) => void;
    onChange?: (value: string) => void;
    label?: string;
    placeholder?: string;
    minLength?: number;
    debounceMs?: number;
    resetKey?: string | number;
    variant?: FilterVariant;
}

export const FilterSearch = ({
    value,
    onSearch,
    onChange,
    label,
    placeholder,
    minLength,
    debounceMs,
    resetKey,
    variant,
}: FilterSearchProps) => {
    return (
        <FilterSection label={label} variant={variant} className="w-full">
            <SearchBar
                key={resetKey}
                onSearch={onSearch}
                onChange={onChange}
                initialValue={value}
                placeholder={placeholder}
                minLength={minLength}
                debounceMs={debounceMs}
                className="w-full max-w-none"
            />
        </FilterSection>
    );
};
