import React from "react";

const Loader = ({ text = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="loader-spinner">
        <div />
        <div />
        <div />
        <div />
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">
        {text}
      </p>
    </div>
  );
};

export default Loader;