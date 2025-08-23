import type { IconType } from "react-icons";
import { MdOutlineDisabledByDefault } from "react-icons/md";

interface Props {
  handleOnAdd?: () => void;
  iconAdd: IconType;
  labelAdd: string;
  title: string;
  filters: React.ReactElement;
}

const Header = ({ handleOnAdd, iconAdd, title, labelAdd, filters }: Props) => {
  const Icon = iconAdd || MdOutlineDisabledByDefault;
  return (
    <div className="bg-white rounded-lg shadow mb-6 p-4">
      <div className="flex flex-wrap justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {
          handleOnAdd && (
            <button
              onClick={handleOnAdd}
              className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Icon />
              <span>{labelAdd}</span>
            </button>
          )
        }
      </div>
      {filters}
    </div>
  );
};

export default Header;
