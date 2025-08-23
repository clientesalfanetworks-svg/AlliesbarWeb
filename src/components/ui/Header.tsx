import React from "react";

interface Props {
  // Nuevo: pasar uno o varios botones ya construidos (React elements)
  buttons?: React.ReactElement | React.ReactElement[];
  title: string;
  filters: React.ReactElement;
}

const Header = ({ buttons, title, filters }: Props) => {

  const renderButtons = () => {
    if (buttons) {
      if (Array.isArray(buttons)) {
        return (
          <div className="flex items-center space-x-2">
            {buttons.map((btn, i) => (
              <span key={i} className="inline-flex">
                {btn}
              </span>
            ))}
          </div>
        );
      }
      return <div className="flex items-center">{buttons}</div>;
    }

    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow mb-6 p-4">
      <div className="flex flex-wrap justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {renderButtons()}
      </div>
      {filters}
    </div>
  );
};

export default Header;