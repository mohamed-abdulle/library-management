import type { RentalView } from "src/types/rentalTypes";
import dateUtil from "src/utils/dateUtil";

export const dueDaysCalculator = (rental: RentalView) => {
  const daysUntilDue = dateUtil.differenceInDays(
    rental.dueDate,
    dateUtil.today(),
  );
  if (rental.returnedDate)
    return { label: "", value: "-", className: "", status: "returned" };
  if (daysUntilDue < 0) {
    return {
      label: "Overdue By",
      value: Math.abs(daysUntilDue),
      className: "danger-color",
      status: "overdue",
    };
  }

  if (daysUntilDue > 0) {
    return {
      label: "Due In",
      value: daysUntilDue,
      className: "info-color",
      status: "due",
    };
  } else {
    return {
      label: "Due In",
      value: 0,
      className: "warning-color",
      status: "today",
    };
  }
};
