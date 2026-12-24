import React from 'react';

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export function Table({ children, className = '' }: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${className}`}>{children}</table>
    </div>
  );
}

export function TableHeader({ children, className = '' }: TableProps) {
  return <thead className={className}>{children}</thead>;
}

export function TableBody({ children, className = '' }: TableProps) {
  return <tbody className={className}>{children}</tbody>;
}

export function TableRow({ children, className = '' }: TableProps) {
  return <tr className={`border-b border-gray-100 hover:bg-gray-50 ${className}`}>{children}</tr>;
}

export function TableHead({ children, className = '' }: TableProps) {
  return (
    <th className={`text-left py-3 px-4 font-semibold text-gray-700 ${className}`}>
      {children}
    </th>
  );
}

export function TableCell({ children, className = '' }: TableProps) {
  return <td className={`py-3 px-4 ${className}`}>{children}</td>;
}
