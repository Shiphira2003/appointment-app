"use client";
import React from "react";
import { Loader } from "@/components/loader";
import { Card } from "@/components/ui/card";
import Image from "next/image";

type Props = {
  onBack(): void;
  products?:
    | {
        name: string;
        image: string;
        price: number;
      }[]
    | undefined;
  amount?: number;
  onNext(): void;
  stripeId?: string;
};

const PaymentCheckout = ({ onBack, onNext, amount, products, stripeId }: Props) => {
  return (
    <div className="flex flex-col gap-5 justify-center">
      <div className="flex justify-center">
        <h2 className="text-4xl font-bold mb-5">Payment</h2>
      </div>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-6 text-center">
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Payment processing has been removed. This platform is now free to use.
        </p>
        {amount != null && (
          <p className="text-2xl font-bold text-slate-800 dark:text-white mt-4">
            Appointment Value: ${amount}
          </p>
        )}
        <div className="flex flex-col gap-2 mt-6">
          {products?.map((product, key) => (
            <Card key={key} className="w-full flex gap-2 p-3">
              <div className="w-2/12 aspect-square relative">
                <Image
                  src={`https://ucarecdn.com/${product.image}/`}
                  alt="product"
                  fill
                />
              </div>
              <div className="flex-1 flex justify-between">
                <p className="text-xl font-semibold">{product.name}</p>
                <p className="text-2xl font-bold">${product.price}</p>
              </div>
            </Card>
          ))}
        </div>
        <button
          onClick={onNext}
          className="mt-6 w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  );
};

export default PaymentCheckout;
