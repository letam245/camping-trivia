import React from 'react';

const Art = ({ children }) => (
	<svg viewBox='0 0 100 100' width='100%' height='100%' aria-hidden='true'>
		{children}
	</svg>
);

export const PICS = [
	// 1. S'more stack ("s'more short for")
	<Art key='smore'>
		<rect x='16' y='62' width='68' height='13' rx='4' fill='#C98A3B' />
		<rect x='21' y='49' width='58' height='13' rx='3' fill='#6B3A1F' />
		<ellipse cx='50' cy='41' rx='28' ry='13' fill='#F6EFDC' stroke='#C9BFA6' strokeWidth='2.5' />
		<rect x='16' y='22' width='68' height='13' rx='4' fill='#C98A3B' />
	</Art>,
	// 2. Marshmallow roasting over flame (1927 s'mores recipe)
	<Art key='roast'>
		<line x1='18' y1='86' x2='64' y2='38' stroke='#6B3A1F' strokeWidth='4.5' strokeLinecap='round' />
		<rect x='54' y='20' width='28' height='25' rx='9' fill='#F6EFDC' stroke='#C9BFA6' strokeWidth='2.5' />
		<path d='M27 90 q-9 -15 4 -24 q-2 13 9 15 q11 2 6 -11 q13 9 2 24 q-9 9 -21 -4z' fill='#E0592E' />
		<path d='M31 86 q-3 -8 3 -12 q0 8 6 9 q-1 8 -9 3z' fill='#F2A33C' />
	</Art>,
	// 3. Trail mix bowl (GORP)
	<Art key='gorp'>
		<path d='M19 50 h62 q0 32 -31 32 q-31 0 -31 -32z' fill='#8FD6BC' />
		<circle cx='34' cy='42' r='6.5' fill='#6B3A1F' />
		<circle cx='50' cy='37' r='6.5' fill='#F2A33C' />
		<circle cx='66' cy='42' r='6.5' fill='#E0592E' />
		<circle cx='42' cy='28' r='5.5' fill='#7A6FDD' />
		<circle cx='58' cy='26' r='5.5' fill='#D4537E' />
	</Art>,
	// 4. Beef jerky strip
	<Art key='jerky'>
		<path d='M21 30 q15 -9 26 2 q8 8 21 4 q15 -4 13 13 q-2 15 -17 21 q-17 8 -32 -2 q-15 -11 -15 -23 q0 -11 4 -15z' fill='#9C4A24' />
		<path d='M30 43 q11 6 26 4 M28 56 q13 8 30 2' stroke='#6B3A1F' strokeWidth='3.5' fill='none' strokeLinecap='round' />
	</Art>,
	// 5. Hobo dinner - foil packet on coals
	<Art key='foil'>
		<path d='M24 44 L50 26 L76 44 L71 73 L29 73 Z' fill='#C9C9C9' stroke='#8F8F8F' strokeWidth='2.5' />
		<path d='M24 44 L50 52 L76 44 M50 26 L50 52' stroke='#E8E8E8' strokeWidth='2.5' fill='none' />
		<path d='M37 84 q3 -6 0 -10 M50 86 q3 -6 0 -10 M63 84 q3 -6 0 -10' stroke='#E0592E' strokeWidth='3.5' fill='none' strokeLinecap='round' />
	</Art>,
	// 6. S'more (banana boat question)
	<Art key='smore2'>
		<rect x='16' y='62' width='68' height='13' rx='4' fill='#C98A3B' />
		<rect x='21' y='49' width='58' height='13' rx='3' fill='#6B3A1F' />
		<ellipse cx='50' cy='41' rx='28' ry='13' fill='#F6EFDC' stroke='#C9BFA6' strokeWidth='2.5' />
		<rect x='16' y='22' width='68' height='13' rx='4' fill='#C98A3B' />
	</Art>,
	// 7. Meatball (onion bomb question)
	<Art key='meatball'>
		<circle cx='50' cy='54' r='28' fill='#8A4A2B' stroke='#6B3A1F' strokeWidth='2.5' />
		<circle cx='40' cy='46' r='2.6' fill='#6B3A1F' />
		<circle cx='56' cy='42' r='2.6' fill='#6B3A1F' />
		<circle cx='62' cy='58' r='2.6' fill='#6B3A1F' />
		<circle cx='44' cy='64' r='2.6' fill='#6B3A1F' />
		<circle cx='53' cy='53' r='2.6' fill='#6B3A1F' />
		<path d='M38 38 q10 -8 24 -2' stroke='#A05C38' strokeWidth='3.5' fill='none' strokeLinecap='round' />
		<path d='M44 20 q3 -6 0 -10 M52 22 q3 -6 0 -10 M60 20 q3 -6 0 -10' stroke='#C9C9C9' strokeWidth='2.8' fill='none' strokeLinecap='round' />
	</Art>,
	// 8. Bread on a stick (bannock)
	<Art key='bannock'>
		<line x1='17' y1='87' x2='70' y2='29' stroke='#6B3A1F' strokeWidth='4.5' strokeLinecap='round' />
		<path d='M51 21 q19 6 13 24 q-4 13 -19 11 q-13 -2 -11 -17 q2 -13 17 -18z' fill='#F2A33C' />
		<path d='M49 30 q9 4 4 15' stroke='#C98A3B' strokeWidth='3.5' fill='none' strokeLinecap='round' />
	</Art>,
	// 9. Instant ramen cup with chopsticks
	<Art key='ramen'>
		<path d='M30 34 h40 l-5 46 q-1 6 -7 6 h-16 q-6 0 -7 -6z' fill='#F6EFDC' stroke='#C9BFA6' strokeWidth='2.5' />
		<rect x='27' y='28' width='46' height='9' rx='4' fill='#E0592E' />
		<path d='M36 50 q7 -5 14 0 q7 5 14 0 M36 62 q7 -5 14 0 q7 5 14 0' stroke='#F2A33C' strokeWidth='3' fill='none' strokeLinecap='round' />
		<line x1='58' y1='10' x2='72' y2='40' stroke='#6B3A1F' strokeWidth='3' strokeLinecap='round' />
		<line x1='66' y1='9' x2='76' y2='38' stroke='#6B3A1F' strokeWidth='3' strokeLinecap='round' />
	</Art>,
	// 10. Chocolate lava orange
	<Art key='orange'>
		<circle cx='50' cy='56' r='28' fill='#F2A33C' stroke='#C97A28' strokeWidth='2.5' />
		<path d='M30 44 a28 28 0 0 1 40 0 v-8 h-40z' fill='none' />
		<path d='M28 45 h44' stroke='#C97A28' strokeWidth='2.5' />
		<path d='M32 45 q18 14 36 0 q-4 -10 -18 -10 q-14 0 -18 10z' fill='#6B3A1F' />
		<path d='M50 28 q0 -8 8 -10 q2 7 -4 10z' fill='#5FA05B' />
	</Art>,
	// 11. Taco (walking taco question)
	<Art key='taco'>
		<path d='M14 62 a36 36 0 0 1 72 0 z' fill='#F2C94C' stroke='#C98A3B' strokeWidth='2.5' />
		<path d='M22 62 a28 28 0 0 1 56 0 z' fill='#8A4A2B' />
		<path d='M24 60 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0' stroke='#5FA05B' strokeWidth='3.5' fill='none' strokeLinecap='round' />
		<circle cx='36' cy='56' r='2.8' fill='#D64545' />
		<circle cx='52' cy='54' r='2.8' fill='#D64545' />
		<circle cx='66' cy='56' r='2.8' fill='#D64545' />
	</Art>,
	// 12. Pot of Texas chili
	<Art key='chili'>
		<path d='M21 42 h58 v7 q0 30 -29 30 q-29 0 -29 -30z' fill='#3E3B36' />
		<rect x='29' y='35' width='42' height='9' rx='4.5' fill='#5C574F' />
		<path d='M32 42 q9 6 18 0 q9 6 18 0' stroke='#B33A2B' strokeWidth='5' fill='none' strokeLinecap='round' />
		<circle cx='40' cy='50' r='4.5' fill='#8A4A2B' />
		<circle cx='56' cy='54' r='4.5' fill='#8A4A2B' />
		<path d='M62 24 q6 -4 4 -12 q8 4 4 14 q-3 6 -8 -2z' fill='#D64545' />
		<path d='M40 28 q3 -6 0 -10 M50 30 q3 -6 0 -10' stroke='#C9C9C9' strokeWidth='2.8' fill='none' strokeLinecap='round' />
	</Art>,
	// 13. Trout
	<Art key='trout'>
		<path d='M17 50 q17 -19 44 -15 q11 2 17 11 q-9 13 -21 17 q-25 8 -40 -13z' fill='#5B9BD5' />
		<path d='M77 46 l15 -13 l-4 15 l4 13 l-15 -11z' fill='#2E6DA4' />
		<circle cx='31' cy='46' r='3.2' fill='#12314F' />
		<path d='M40 40 q11 -4 21 0 M38 54 q13 5 26 0' stroke='#2E6DA4' strokeWidth='2.8' fill='none' strokeLinecap='round' />
	</Art>,
	// 14. Stack of buttermilk pancakes
	<Art key='pancakes'>
		<ellipse cx='50' cy='72' rx='32' ry='9' fill='#C98A3B' />
		<ellipse cx='50' cy='63' rx='30' ry='9' fill='#F2A33C' />
		<ellipse cx='50' cy='54' rx='31' ry='9' fill='#C98A3B' />
		<ellipse cx='50' cy='45' rx='29' ry='9' fill='#F2A33C' />
		<path d='M36 42 q4 8 -2 14 M50 40 q4 8 -2 14 M64 42 q4 8 -2 14' stroke='#8A4A2B' strokeWidth='3.5' fill='none' strokeLinecap='round' />
		<rect x='42' y='28' width='16' height='10' rx='2.5' fill='#F6EFDC' stroke='#C9BFA6' strokeWidth='2' />
	</Art>
];
