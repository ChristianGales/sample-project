import Link from "next/link";
interface BreadcrumbProps {
  pageName: string;
}
const BreadcrumbPageName = ({ pageName }: BreadcrumbProps) => {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center text-[20px] lg:text-[22px]">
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

export default BreadcrumbPageName;
