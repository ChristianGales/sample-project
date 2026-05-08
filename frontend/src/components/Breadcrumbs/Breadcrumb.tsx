import Link from "next/link";
import { useAuth } from "@/utils/AuthContext";

interface BreadcrumbProps {
  pageName: string;
}
const Breadcrumb = ({ pageName }: BreadcrumbProps) => {
  const { user, schoolyear, semester, logout } = useAuth();
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center text-[18px] lg:text-[22px]">
     
      {/* <div className=" dark:text-white">
      {semester}
      </div> */}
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

export default Breadcrumb;
