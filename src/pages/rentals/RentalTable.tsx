import DataTable, { type TableColumn } from "react-data-table-component";
import { dueDaysCalculator } from "./dueDaysCalculator";
import { BiLinkExternal } from "react-icons/bi";
import { useState } from "react";
import ConfirmationModal from "src/components/my-modal/ConfirmationModal";
import RentalForm from "./RentalForm";
import MyModal from "src/components/my-modal/MyModal";
import apiWithToast from "src/api/toastifiedApi";
import { deleteRentalAPI, undoReturnRentalAPI } from "src/api/rentalApi";
import type { RentalStatus, RentalView } from "src/types/rentalTypes";
import dateUtil from "src/utils/dateUtil";
import StatusBadge, {
  type StatusBadgeType,
} from "src/components/status-badge/StatusBadge";
import { RiDeleteBin2Line } from "react-icons/ri";
import TableActionMenu from "src/components/table-action-menu/TableActionMenu";
import ReturnRental from "./ReturnRental";
import { CgUndo } from "react-icons/cg";
import { MdUndo } from "react-icons/md";
import { FiEdit } from "react-icons/fi";
import { DEFAULT_PAGINATION_OPTIONS } from "src/utils/constants";
import Loading from "src/components/loading/Loading";
import RentalCard from "./rental-card/RentalCard";
import useMediaQuery from "src/utils/custom-hooks/useMediaQuery";

export const COLUMN_IDS = [
  "book",
  "customer",
  "staff",
  "rentedDate",
  "dueDate",
  "overdueDays",
  "status",
  "actions",
] as const;

export type RentalColumnId = (typeof COLUMN_IDS)[number];

type RentalTableColumn = TableColumn<RentalView> & {
  id: RentalColumnId;
};

type RentalTableProps = {
  pagination?: boolean;
  rentals: RentalView[];
  getRentals: () => void;
  isCompact?: boolean;
  paginationTotalRows?: number;
  paginationPerPage?: number;
  onChangePage?: (page: number) => void;
  onChangeRowsPerPage?: (rowsPerPage: number) => void;
  paginationServer?: boolean;
  tableLoading?: boolean;
  resetDefaultPage?: boolean;
  firstResize?: string;
  secondResize?: string;
} & (
  | {
      hideColumns?: RentalColumnId[];
      showColumns?: never;
    }
  | {
      showColumns?: RentalColumnId[];
      hideColumns?: never;
    }
);

export default function RentalTable({
  rentals,
  getRentals,
  isCompact = false,
  hideColumns,
  showColumns,
  pagination = true,
  paginationTotalRows,
  paginationPerPage = 10,
  onChangePage,
  onChangeRowsPerPage,
  paginationServer = true,
  tableLoading,
  resetDefaultPage,
  firstResize = "1000px",
  secondResize = "650px",
}: RentalTableProps) {
  const isFirstResize = useMediaQuery(`(max-width: ${firstResize})`);
  const isSecondResize = useMediaQuery(`(max-width: ${secondResize})`);
  const [openEditRental, setOpenEditRental] = useState(false);
  const [openViewRental, setOpenViewRental] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<RentalView | null>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [openUndoReturn, setOpeningUndoReturnModal] = useState(false);

  const [openingReturnModal, setOpeningReturnModal] = useState(false);

  const onDeleting = (record: RentalView) => {
    apiWithToast(deleteRentalAPI(record.id)).then(() => {
      getRentals();
      setOpenDelete(false);
    });
  };

  const onUndoReturn = (record: RentalView) => {
    apiWithToast(undoReturnRentalAPI(record.id)).then(() => {
      getRentals();

      setOpeningUndoReturnModal(false);
    });
  };

  const setupStatus = (row: RentalView) => {
    const status = row.status;
    const statusMap: Record<
      RentalStatus,
      { title: string; status: StatusBadgeType }
    > = {
      returned: {
        title: "Returned",
        status: "success",
      },
      overdue: {
        title: "Overdue",
        status: "danger",
      },
      active: {
        title: "active",
        status: "info",
      },
    };

    const currentStatus = statusMap[status];

    return StatusBadge(currentStatus);
  };

  const columns: RentalTableColumn[] = [
    {
      id: "book",
      name: "Book",
      selector: (row) => row.bookTitle,
      sortable: true,
      grow: 3,
    },
    {
      id: "customer",
      name: "Customer",
      selector: (row) => row.customerName,
      sortable: true,
      grow: 3,
    },
    {
      id: "staff",
      name: "Staff",
      selector: (row) => row.staffName,
      sortable: true,
      omit: isFirstResize,
      grow: 3,
    },
    {
      id: "rentedDate",
      name: "Rented",
      selector: (row) => row.rentedDate,
      cell: (row) => (
        <div title={dateUtil.readable(row.rentedDate)}>
          {isCompact
            ? dateUtil.short(row.rentedDate)
            : dateUtil.readable(row.rentedDate)}
        </div>
      ),
      sortable: true,
      omit: isFirstResize,
      grow: 2,
    },
    {
      id: "dueDate",
      name: "Due",
      selector: (row) => row.dueDate,
      cell: (row) => (
        <div title={dateUtil.readable(row.dueDate)}>
          {isCompact
            ? dateUtil.short(row.dueDate)
            : dateUtil.readable(row.dueDate)}
        </div>
      ),
      sortable: true,
      omit: isFirstResize,
      grow: 2,
    },
    {
      id: "overdueDays",
      name: "Days",

      cell: (row) => {
        const { value, className } = dueDaysCalculator(row);

        return <div className={`font-bold ${className}`}>{value}</div>;
      },
      minWidth: "60px",
      center: true,
      grow: 1,
    },
    {
      id: "status",
      name: "Status",
      cell: (row) => <div>{setupStatus(row)}</div>,
      sortable: true,
      minWidth: "114px",
      grow: 1,
    },
    {
      id: "actions",
      name: "",
      right: true,
      cell: (record: RentalView) => {
        const status = record.status;

        return (
          <div className="flex text-2xl table-actions">
            <TableActionMenu
              items={[
                {
                  label: "View",
                  icon: <BiLinkExternal />,
                  standAlone: !isFirstResize,
                  onClick: () => {
                    setSelectedRecord(record);
                    setOpenViewRental(true);
                  },
                },
                {
                  label: "Return Book",
                  icon: <MdUndo />,
                  hide: status === "returned",
                  onClick: () => {
                    setOpeningReturnModal(true);
                    setSelectedRecord(record);
                  },
                },
                {
                  label: "Undo Return",
                  icon: <CgUndo />,
                  hide: status !== "returned",
                  onClick: () => {
                    setOpeningUndoReturnModal(true);
                    setSelectedRecord(record);
                  },
                },
                {
                  label: "Admin Edit",
                  icon: <FiEdit />,
                  onClick: () => {
                    setSelectedRecord(record);
                    setOpenEditRental(true);
                  },
                },
                {
                  label: "Admin Delete",
                  icon: <RiDeleteBin2Line />,
                  onClick: () => {
                    setSelectedRecord(record);
                    setOpenDelete(true);
                  },
                },
              ]}
            />
          </div>
        );
      },
      sortable: true,
      width: isFirstResize ? "60px" : "100px",
    },
  ];

  const filteredColumns = (() => {
    if (showColumns) {
      return columns.filter((column) => showColumns.includes(column.id));
    }

    if (hideColumns) {
      return columns.filter((column) => !hideColumns.includes(column.id));
    }

    return columns;
  })();

  return (
    <>
      {isSecondResize ? (
        <div className="rental-card-view">
          {tableLoading ? (
            <Loading />
          ) : (
            rentals.map((rental) => (
              <RentalCard
                key={rental.id}
                rental={rental}
                onView={(record) => {
                  setSelectedRecord(record);
                  setOpenViewRental(true);
                }}
                onReturn={(record) => {
                  setSelectedRecord(record);
                  setOpeningReturnModal(true);
                }}
                onUndoReturn={(record) => {
                  setSelectedRecord(record);
                  setOpeningUndoReturnModal(true);
                }}
                onEdit={(record) => {
                  setSelectedRecord(record);
                  setOpenEditRental(true);
                }}
                onDelete={(record) => {
                  setSelectedRecord(record);
                  setOpenDelete(true);
                }}
              />
            ))
          )}
        </div>
      ) : (
        <div className="my-table">
          <DataTable
            data={rentals}
            columns={filteredColumns}
            pagination={pagination}
            paginationTotalRows={paginationTotalRows}
            paginationPerPage={paginationPerPage}
            onChangePage={onChangePage}
            paginationServer={paginationServer}
            onChangeRowsPerPage={onChangeRowsPerPage}
            paginationRowsPerPageOptions={DEFAULT_PAGINATION_OPTIONS}
            paginationResetDefaultPage={resetDefaultPage}
            progressPending={tableLoading}
            progressComponent={<Loading />}
          />
        </div>
      )}

      {openDelete && selectedRecord && (
        <ConfirmationModal
          onClose={() => {
            setOpenDelete(false);
          }}
          onConfirm={() => onDeleting(selectedRecord)}
        />
      )}

      {openUndoReturn && selectedRecord && (
        <ConfirmationModal
          onClose={() => {
            setOpeningUndoReturnModal(false);
          }}
          onConfirm={() => onUndoReturn(selectedRecord)}
        />
      )}

      {openViewRental && selectedRecord && (
        <MyModal
          onClose={() => {
            setOpenViewRental(false);
          }}
        >
          <RentalForm
            isViewing
            editingRecord={selectedRecord}
            getRentals={getRentals}
            onClose={() => {
              setOpenViewRental(false);
            }}
          />
        </MyModal>
      )}

      {openEditRental && selectedRecord && (
        <MyModal
          onClose={() => {
            setOpenEditRental(false);
          }}
        >
          <RentalForm
            isEditing
            editingRecord={selectedRecord}
            rentalId={selectedRecord.id}
            getRentals={getRentals}
            onClose={() => {
              setOpenEditRental(false);
            }}
          />
        </MyModal>
      )}

      {openingReturnModal && selectedRecord && (
        <MyModal
          onClose={() => {
            setOpeningReturnModal(false);
          }}
        >
          <ReturnRental
            onClose={() => {
              setOpeningReturnModal(false);
            }}
            rentalId={selectedRecord.id}
            getRentals={getRentals}
          />
        </MyModal>
      )}
    </>
  );
}
