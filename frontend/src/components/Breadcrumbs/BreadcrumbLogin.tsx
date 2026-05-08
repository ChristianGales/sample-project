import Link from "next/link";
interface BreadcrumbProps {
  pageName: string;
}
const Breadcrumb = ({ pageName }: BreadcrumbProps) => {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center text-[20px] lg:text-[22px]">
      <div className="font-bold text-black dark:text-white pr-2">
       
      </div>
      </div>
      

     
    </div>
  );
};

export default Breadcrumb;
