import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import ClickOutside from "@/components/Home/ClickOutside";
import { apiUsers } from "@/utils/api";
import { useRouter } from "next/navigation";
import { useAuth } from "@/utils/AuthContext";
interface User {
  id: number;
  first_name: string;
  last_name: string;
  role?: string;
}

const DropdownUser = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userjson, setuserjson] = useState<User>();
  const router = useRouter();
  const { user, token } = useAuth();
  // ✅ Load user from session storage
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      fetchUser(`${storedUser}`);
    } else {
      console.error("❌ No user found in session storage. Redirecting...");
      router.push("/");
    }
  }, []);

  const fetchUser = async (user:string)=>{
    const res = await apiUsers(token).get(`api/users/${user}`);
    setuserjson(res.data);
  }

  return (
    <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
      <Link
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-4"
        href="#"
      >
        <span className="text-right lg:block">
        <span className="block text-sm font-medium text-black dark:text-white">
          {(userjson?.first_name ?? '') + ' ' + (userjson?.last_name ?? '')}
        </span>
          <span className="block text-xs">{userjson?.role || "No Position"}</span>
        </span>

        <span className="h-12 w-12 rounded-full">
          <Image
            width={112}
            height={112}
            src={"/images/user/profile-icon.png"}
            style={{ width: "auto", height: "auto" }}
            alt="User"
            priority
          />
        </span>
      </Link>
    </ClickOutside>
  );
};

export default DropdownUser;
