import React from "react";

type Props = {};
const DevicesIcon = (props: Props) => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.5 12H19.5C20.9 12 22 13.1 22 14.5V19.5C22 20.9 20.9 22 19.5 22H15.5C14.1 22 13 20.9 13 19.5V18.5"
        stroke="#636363"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 12H11.5C10.1 12 9 10.9 9 9.5V4.5C9 3.1 10.1 2 11.5 2H17.5C18.9 2 20 3.1 20 4.5V6"
        stroke="#636363"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 12H13V16.5C13 17.9 11.9 19 10.5 19H4.5C3.1 19 2 17.9 2 16.5V12Z"
        stroke="#636363"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default DevicesIcon;
