import React from "react";

type Props = {};

const ChatIcon = (props: Props) => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M22 14.0001V17.0001C22 20.0001 20 22.0001 17 22.0001H7C4 22.0001 2 20.0001 2 17.0001V7.0001C2 4.0001 4 2.0001 7 2.0001H10"
        stroke="#636363"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 14.0001H17C14 14.0001 14 12.0001 14 9.00009V4.00009L22 14.0001Z"
        stroke="#636363"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ChatIcon;
