import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Player } from "@lordicon/react";
import { motion, AnimatePresence } from "framer-motion";
import { useMotionValue } from "framer-motion";



// Left Side Icons
import historyIcon from "../../assets/icons/time.json";
import buyIcon from "../../assets/icons/bill.json";
import profileIcon from "../../assets/icons/man.json";

// Right Side Icons
import userIcon from "../../assets/icons/user.json";
import customerIcon from "../../assets/icons/customer.json";
import productIcon from "../../assets/icons/product2.json";
import accountIcon from "../../assets/icons/account.json";
import reportIcon from "../../assets/icons/report.json";

const BottomNavbar = () => {
  const playerRefs = useRef([]);
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const x = useMotionValue(0);
const y = useMotionValue(0);

  const leftNavItems = [
    { label: "Quotation", icon: historyIcon, path: "/quotation" },
    { label: "Reports", icon: reportIcon, path: "/reports" },
    { label: "Invoice", icon: buyIcon, path: "/invoice" },
    { label: "Profile", icon: profileIcon, path: "/profile" },
  ];

  const rightNavItems = [
    { label: "User", icon: userIcon, path: "/user" },
    { label: "Customers", icon: customerIcon, path: "/customers" },
    { label: "Products", icon: productIcon, path: "/products" },
    { label: "Accounts", icon: accountIcon, path: "/accounts" },
  ];

  const playIcon = (index) => {
    const player = playerRefs.current[index];
    if (player) {
      player.goToFirstFrame?.();
      player.play?.();
    }
  };

  const renderNavGroup = (items, startIndex) => (
    <div
      className={`
        flex items-center gap-1
        transition-all duration-500 ease-in-out
        ${open ? "w-[280px] opacity-100 px-1" : "w-0 opacity-0 overflow-hidden"}
      `}
    >
      {items.map((item, idx) => {
        const globalIndex = startIndex + idx;
        const isActive = location.pathname === item.path;

        return (
          <Link
            key={globalIndex}
            to={item.path}
            onClick={() => setOpen(false)}
            onMouseEnter={() => playIcon(globalIndex)}
            className={`
              group flex flex-col items-center justify-center flex-1 h-11 rounded-full
              transition-all duration-300
              ${
                isActive
                  ? "bg-white/15 text-white"
                  : "text-blue-300/70 hover:text-white hover:bg-white/5"
              }
            `}
          >
            <Player
              ref={(el) => (playerRefs.current[globalIndex] = el)}
              icon={item.icon}
              size={22}
              colors="primary:#ffffff,secondary:#ffffff"
            />

            <span className="text-[10px] mt-0.5 font-medium whitespace-nowrap">
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {/* ================= BACKDROP ================= */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: 0,
              backdropFilter: "blur(0px)",
            }}
            animate={{
              opacity: 1,
              backdropFilter: "blur(10px)",
            }}
            exit={{
              opacity: 0,
              backdropFilter: "blur(0px)",
            }}
            transition={{
              duration: 0.35,
              ease: "easeInOut",
            }}
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ================= NAVBAR ================= */}
      <motion.nav
        drag
        dragMomentum={false}
        dragElastic={0.08}
         style={{ x, y }}
        dragConstraints={{
          top: -500,
          left: -400,
          right: 400,
          bottom: 0,
        }}
        animate={{
          width: open ? 640 : 60,
          scale: open ? 1 : 0.75,
          y: open ? -12 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 200,
          damping: 28,
        }}
        className={`
          fixed bottom-6 left-1/2 -translate-x-1/2
          h-[60px]
          bg-[var(--primary)]
          rounded-full
          shadow-[0_25px_50px_-12px_rgba(15,23,42,0.6)]
          flex items-center justify-between
          z-50
          cursor-grab
          ${open ? "p-1.5" : "pr-3"}
        `}
      >
        {/* Left Links */}
        {renderNavGroup(leftNavItems, 0)}

        {/* Toggle */}
        <div className="flex-1 flex items-center justify-center h-full">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpen(!open)}
            className={`
              rounded-full
              bg-white
              text-blue-950
              flex items-center justify-center
              cursor-pointer
              shadow-md
              flex-shrink-0
              transition-all duration-300
              ${
                open
                  ? "rotate-180 w-12 h-12"
                  : "hover:scale-105 w-[60px] h-[60px]"
              }
            `}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Right Links */}
        {renderNavGroup(rightNavItems, 4)}
      </motion.nav>
    </>
  );
};

export default BottomNavbar;