import { useState } from "react";
import Link from "next/link";
import ClickOutside from "@/components/Home/ClickOutside";

const DropdownNotification = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifying, setNotifying] = useState(true);

  return (
    <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
      <div></div>
    </ClickOutside>
  );
};

export default DropdownNotification;
