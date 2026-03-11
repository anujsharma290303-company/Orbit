import { useContext } from "react";
import { FavouritesContext } from "./FavouritesContext"; 
import type { FavouritesContextValue } from "./FavouritesContext";

export function useFavourites(): FavouritesContextValue {
  const context = useContext(FavouritesContext);

  if (!context) {
    throw new Error("useFavourites must be used within a FavouritesProvider");
  }

  return context;
}