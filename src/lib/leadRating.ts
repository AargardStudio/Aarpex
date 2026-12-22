export const getLeadRating = (leadScore: number): "Hot" | "Warm" | "Cold" => {
  if (leadScore >= 75) return "Hot";
  if (leadScore >= 45) return "Warm";
  return "Cold";
};
