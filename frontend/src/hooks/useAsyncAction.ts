import { useCallback, useState } from "react";
import { getErrorMessage } from "../services/apiClient";

export const useAsyncAction = () => {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**Zwraca wyniki akcji albo undefinec, gdy jest błąd */
    const run = useCallback(async <T>(action: () => Promise<T>, fallbackError: string) =>{
        setIsPending(true);
        setError(null);
        try{
            return await action();
        } catch(err) {
            setError(getErrorMessage(error, fallbackError));
            return undefined;
        } finally {
            setIsPending(false);
        }
    }, []);
    return {run, isPending, error, setError};
};