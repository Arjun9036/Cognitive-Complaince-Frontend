import React from "react";

const RiskEntitiesTable = ({ riskEntities }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-200 rounded-lg shadow-md">
        <thead className="bg-red-100">
          <tr>
            <th className="px-4 py-2 border-b text-left">Page</th>
            <th className="px-4 py-2 border-b text-left">Risk Sentence</th>
          </tr>
        </thead>
        <tbody>
          {riskEntities.map((risk, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className="px-4 py-2 border-b">{risk.page}</td>
              <td className="px-4 py-2 border-b">{risk.sentence}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RiskEntitiesTable;
