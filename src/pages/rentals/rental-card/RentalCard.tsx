import { ClipboardList, Undo2, RotateCcw, Pencil, Trash2 } from "lucide-react";

import type { RentalView, RentalStatus } from "src/types/rentalTypes";
import type { StatusBadgeType } from "src/components/status-badge/StatusBadge";

import StatusBadge from "src/components/status-badge/StatusBadge";
import TableActionMenu from "src/components/table-action-menu/TableActionMenu";
import dateUtil from "src/utils/dateUtil";
import { dueDaysCalculator } from "../dueDaysCalculator";

import "./RentalCard.sass";

type RentalCardProps = {
  rental: RentalView;
  onView: (rental: RentalView) => void;
  onReturn: (rental: RentalView) => void;
  onUndoReturn: (rental: RentalView) => void;
  onEdit: (rental: RentalView) => void;
  onDelete: (rental: RentalView) => void;
};

const statusMap: Record<
  RentalStatus,
  { title: string; status: StatusBadgeType }
> = {
  returned: { title: "Returned", status: "success" },
  overdue: { title: "Overdue", status: "danger" },
  active: { title: "Active", status: "info" },
};

export default function RentalCard({
  rental,
  onView,
  onReturn,
  onUndoReturn,
  onEdit,
  onDelete,
}: RentalCardProps) {
  const currentStatus = statusMap[rental.status];

  const {
    label: dueLabel,
    value: dueValue,
    className: dueClass,
  } = dueDaysCalculator(rental);

  return (
    <div className="my-card rental-card">
      <div className="rental-card-header">
        <h3 title={rental.bookTitle} className="rental-card-book">
          {rental.bookTitle}
        </h3>

        <TableActionMenu
          items={[
            {
              label: "View Details",
              icon: <ClipboardList />,
              onClick: () => onView(rental),
            },
            {
              label: "Return Book",
              icon: <RotateCcw />,
              hide: rental.status === "returned",
              onClick: () => onReturn(rental),
            },
            {
              label: "Undo Return",
              icon: <Undo2 />,
              hide: rental.status !== "returned",
              onClick: () => onUndoReturn(rental),
            },
            {
              label: "Admin Edit",
              icon: <Pencil />,
              onClick: () => onEdit(rental),
            },
            {
              label: "Admin Delete",
              icon: <Trash2 />,
              onClick: () => onDelete(rental),
            },
          ]}
        />
      </div>

      <div className="rental-card-people">
        <div className="rental-card-info">
          <span className="rental-card-label">Customer</span>
          <span className="rental-card-value" title={rental.customerName}>
            {rental.customerName}
          </span>
        </div>

        <div className="rental-card-info rental-card-align-end">
          <span className="rental-card-label">Staff</span>
          <span className="rental-card-value" title={rental.staffName}>
            {rental.staffName}
          </span>
        </div>
      </div>

      <div className="rental-card-dates">
        <div className="rental-card-info">
          <span className="rental-card-label">Rented</span>
          <span className="rental-card-value">
            {dateUtil.short(rental.rentedDate)}
          </span>
        </div>

        <div className="rental-card-info rental-card-align-end">
          <span className="rental-card-label">Due Date</span>
          <span className="rental-card-value">
            {dateUtil.short(rental.dueDate)}
          </span>
        </div>
      </div>

      <div className="rental-card-footer">
        <StatusBadge
          title={currentStatus.title}
          status={currentStatus.status}
        />

        <div className="rental-card-overdue">
          <span className="rental-card-ovedue-label">{dueLabel}</span>
          <strong className={`rental-card-overdue-value ${dueClass}`}>
            {dueValue}
          </strong>
        </div>
      </div>
    </div>
  );
}
