import MyStudioNavbar from "./MyStudioNavbar";
import LeftSideMyStudio from "./LeftSideMyStudio";
import RightSideMyStudio from "./RightSideMyStudio";

const MyStudio = () => {
  return (
    <div className="flex flex-col h-screen bg-[rgb(21,21,21)] text-white overflow-hidden">
      <div className="flex-none">
        <MyStudioNavbar />
      </div>
      <div className="flex-1 flex justify-center items-center overflow-hidden p-14 px-40 gap-12">
        <LeftSideMyStudio />
        <RightSideMyStudio/>
      </div>
    </div>
  );
};

export default MyStudio;
