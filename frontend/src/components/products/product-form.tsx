"use client";

import React from "react";

type CreateProductFormProps = {
  id: string;
};

// Products feature removed — this platform no longer supports product listings.
export const CreateProductForm = ({ id }: CreateProductFormProps) => {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-slate-400 text-sm">
      <p className="font-semibold">Products feature removed</p>
      <p className="mt-1 text-xs">NexSched is now free to use. Products and billing have been discontinued.</p>
    </div>
  );
};
