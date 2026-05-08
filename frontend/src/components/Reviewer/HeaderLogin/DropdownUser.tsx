import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import ClickOutside from "@/components/Home/ClickOutside";

const DropdownUser = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
      
       <div></div>
      
    </ClickOutside>
  );
};

export default DropdownUser;
