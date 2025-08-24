// frontend/src/components/common/DataGrid.js
import React, { useState } from "react";
import { Table, Form, Pagination } from "react-bootstrap";

/**
 * Generic DataGrid component for MSDIAL Web App
 *
 * Props:
 * - columns: [{ key: string, label: string }]
 * - data: array of objects (each key matches a column)
 * - selectable: boolean (default false)
 * - pageSize: number (default 10)
 */
const DataGrid = ({ columns, data, selectable = false, pageSize = 10 }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState([]);

  const totalPages = Math.ceil(data.length / pageSize);

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = data.slice(startIndex, startIndex + pageSize);

  const handleSelectRow = (rowIndex) => {
    const rowId = startIndex + rowIndex;
    setSelectedRows((prev) =>
      prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]
    );
  };

  const renderPagination = () => {
    let items = [];
    for (let i = 1; i <= totalPages; i++) {
      items.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    return <Pagination>{items}</Pagination>;
  };

  return (
    <div className="data-grid">
      <Table bordered hover size="sm" className="align-middle">
        <thead className="table-light">
          <tr>
            {selectable && <th style={{ width: "40px" }}>✔</th>}
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginatedData.length > 0 ? (
            paginatedData.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {selectable && (
                  <td className="text-center">
                    <Form.Check
                      type="checkbox"
                      checked={selectedRows.includes(startIndex + rowIndex)}
                      onChange={() => handleSelectRow(rowIndex)}
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key}>{row[col.key]}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="text-center">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {totalPages > 1 && (
        <div className="d-flex justify-content-end">{renderPagination()}</div>
      )}
    </div>
  );
};

export default DataGrid;
