import Link from "next/link";
interface BreadcrumbProps {
  pageName: string;
}
const BreadcrumbAdmission = ({ pageName }: BreadcrumbProps) => {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center text-[20px] lg:text-[22px]">
      <div className="font-bold text-black dark:text-white pr-2">
        Welcome to UEP Admission Portal
      </div>
      </div>
      

      <nav>
        <ol className="flex items-center gap-2">
          <li>
            <Link className="font-medium" href="#">
              Dashboard /
            </Link>
          </li>
          <li className="font-medium text-primary">{pageName}</li>
        </ol>
      </nav>
    </div>
  );
};

export default BreadcrumbAdmission;
