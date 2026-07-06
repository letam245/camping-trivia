import React from "react";

const Art = ({ children }) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
    {children}
  </svg>
);

export const PICS = [
  // 1. S'more stack
  <Art key="smore">
    <rect x="16" y="62" width="68" height="13" rx="4" fill="#C98A3B" />
    <rect x="21" y="49" width="58" height="13" rx="3" fill="#6B3A1F" />
    <ellipse cx="50" cy="41" rx="28" ry="13" fill="#F6EFDC" stroke="#C9BFA6" strokeWidth="2.5" />
    <rect x="16" y="22" width="68" height="13" rx="4" fill="#C98A3B" />
  </Art>,
  // 2. Marshmallow over flame
  <Art key="roast">
    <line x1="18" y1="86" x2="64" y2="38" stroke="#6B3A1F" strokeWidth="4.5" strokeLinecap="round" />
    <rect x="54" y="20" width="28" height="25" rx="9" fill="#F6EFDC" stroke="#C9BFA6" strokeWidth="2.5" />
    <path d="M27 90 q-9 -15 4 -24 q-2 13 9 15 q11 2 6 -11 q13 9 2 24 q-9 9 -21 -4z" fill="#E0592E" />
    <path d="M31 86 q-3 -8 3 -12 q0 8 6 9 q-1 8 -9 3z" fill="#F2A33C" />
  </Art>,
  // 3. Trail mix bowl
  <Art key="gorp">
    <path d="M19 50 h62 q0 32 -31 32 q-31 0 -31 -32z" fill="#8FD6BC" />
    <circle cx="34" cy="42" r="6.5" fill="#6B3A1F" />
    <circle cx="50" cy="37" r="6.5" fill="#F2A33C" />
    <circle cx="66" cy="42" r="6.5" fill="#E0592E" />
    <circle cx="42" cy="28" r="5.5" fill="#7A6FDD" />
    <circle cx="58" cy="26" r="5.5" fill="#D4537E" />
  </Art>,
  // 4. Jerky strip
  <Art key="jerky">
    <path d="M21 30 q15 -9 26 2 q8 8 21 4 q15 -4 13 13 q-2 15 -17 21 q-17 8 -32 -2 q-15 -11 -15 -23 q0 -11 4 -15z" fill="#9C4A24" />
    <path d="M30 43 q11 6 26 4 M28 56 q13 8 30 2" stroke="#6B3A1F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  </Art>,
  // 5. Foil packet on coals
  <Art key="foil">
    <path d="M24 44 L50 26 L76 44 L71 73 L29 73 Z" fill="#C9C9C9" stroke="#8F8F8F" strokeWidth="2.5" />
    <path d="M24 44 L50 52 L76 44 M50 26 L50 52" stroke="#E8E8E8" strokeWidth="2.5" fill="none" />
    <path d="M37 84 q3 -6 0 -10 M50 86 q3 -6 0 -10 M63 84 q3 -6 0 -10" stroke="#E0592E" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  </Art>,
  // 6. Pot of beans
  <Art key="beans">
    <path d="M21 42 h58 v7 q0 30 -29 30 q-29 0 -29 -30z" fill="#3E3B36" />
    <rect x="29" y="35" width="42" height="9" rx="4.5" fill="#5C574F" />
    <circle cx="40" cy="53" r="5.5" fill="#9C4A24" />
    <circle cx="53" cy="60" r="5.5" fill="#C98A3B" />
    <circle cx="61" cy="51" r="5.5" fill="#9C4A24" />
    <circle cx="45" cy="66" r="5.5" fill="#C98A3B" />
  </Art>,
  // 7. Dutch oven with coals and legs
  <Art key="dutch">
    <ellipse cx="50" cy="39" rx="31" ry="8.5" fill="#5C574F" />
    <path d="M19 39 h62 v9 q0 24 -31 24 q-31 0 -31 -24z" fill="#3E3B36" />
    <circle cx="38" cy="35" r="4.5" fill="#E0592E" />
    <circle cx="50" cy="33" r="4.5" fill="#F2A33C" />
    <circle cx="62" cy="35" r="4.5" fill="#E0592E" />
    <path d="M31 76 v9 M50 76 v9 M69 76 v9" stroke="#3E3B36" strokeWidth="5.5" strokeLinecap="round" />
  </Art>,
  // 8. Bannock on a stick
  <Art key="bannock">
    <line x1="17" y1="87" x2="70" y2="29" stroke="#6B3A1F" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M51 21 q19 6 13 24 q-4 13 -19 11 q-13 -2 -11 -17 q2 -13 17 -18z" fill="#F2A33C" />
    <path d="M49 30 q9 4 4 15" stroke="#C98A3B" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  </Art>,
  // 9. Freeze-dried pouch
  <Art key="pouch">
    <path d="M31 21 h38 l7 13 v46 q0 7 -7 7 h-38 q-7 0 -7 -7 v-46z" fill="#7A6FDD" />
    <rect x="25" y="21" width="50" height="11" rx="3.5" fill="#4E43B0" />
    <rect x="36" y="46" width="28" height="19" rx="3.5" fill="#EDEBFC" />
    <path d="M40 56 q5 -7 10 0 q5 7 10 0" stroke="#4E43B0" strokeWidth="2.8" fill="none" strokeLinecap="round" />
  </Art>,
  // 10. Mallow flower
  <Art key="mallow">
    <path d="M50 89 v-31" stroke="#3E7A3A" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M50 71 q-13 -2 -17 -13 q11 0 17 7z M50 62 q13 -2 17 -13 q-11 0 -17 7z" fill="#5FA05B" />
    <circle cx="50" cy="39" r="15" fill="#ED93B1" />
    <circle cx="50" cy="39" r="5.5" fill="#F2A33C" />
    <path d="M50 24 v-7 M63 30 l5 -5 M37 30 l-5 -5" stroke="#ED93B1" strokeWidth="3.5" strokeLinecap="round" />
  </Art>,
  // 11. Walking taco chip bag
  <Art key="taco">
    <path d="M30 23 h40 l6 58 q0 6 -8 6 h-36 q-8 0 -8 -6z" fill="#D64545" />
    <path d="M30 23 h40 l1.5 15 h-43z" fill="#EF8A8A" />
    <path d="M42 46 l6.5 11 h-13z M58 44 l6.5 11 h-13z M50 59 l6.5 11 h-13z" fill="#F2A33C" />
    <path d="M64 18 v23 M60 18 v9 M68 18 v9" stroke="#8F8F8F" strokeWidth="3.5" strokeLinecap="round" />
  </Art>,
  // 12. Trout
  <Art key="trout">
    <path d="M17 50 q17 -19 44 -15 q11 2 17 11 q-9 13 -21 17 q-25 8 -40 -13z" fill="#5B9BD5" />
    <path d="M77 46 l15 -13 l-4 15 l4 13 l-15 -11z" fill="#2E6DA4" />
    <circle cx="31" cy="46" r="3.2" fill="#12314F" />
    <path d="M40 40 q11 -4 21 0 M38 54 q13 5 26 0" stroke="#2E6DA4" strokeWidth="2.8" fill="none" strokeLinecap="round" />
  </Art>
];
