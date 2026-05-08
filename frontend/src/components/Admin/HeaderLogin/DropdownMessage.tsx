import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import ClickOutside from "@/components/Home/ClickOutside";

const DropdownMessage = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifying, setNotifying] = useState(true);


  return (
    <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
      <div></div>
    </ClickOutside>
  );
};

export default DropdownMessage;
