export function SchoolBus({ className }) {
  return (
    <svg className={className} viewBox="0 0 268 133" fill="none" aria-hidden="true">
      <ellipse cx="131" cy="124" rx="121" ry="7" fill="#142940" opacity=".35" />
      <g className="journey-bus__body" strokeLinejoin="round">
        <path d="M24 19h163q19 0 25 13l15 35 23 4q9 2 9 14v19H11V32q0-13 13-13Z" fill="#FFB324" stroke="#573628" strokeWidth="3"/>
        <path d="M13 67V34q0-12 12-12h165q14 0 20 12l13 33Z" fill="#FFDE63"/>
        <path d="M10 31q0-14 15-14h163q17 0 23 14Z" fill="#FFE484" stroke="#573628" strokeWidth="3" />
        <rect x="23" y="21" width="15" height="6" rx="3" fill="#DB4843"/>
        <rect x="179" y="21" width="15" height="6" rx="3" fill="#DB4843"/>
        <path d="M12 70h147m-147 8h147m-147 22h241" stroke="#413532" strokeWidth="4"/>
        {[0, 1, 2, 3].map(i => (
          <g key={i} transform={`translate(${20 + 35*i} 37)`}>
            <rect width="30" height="29" rx="4" stroke="#47342B" strokeWidth="2.5" fill="#8BD8E9"/>
            <path d="M2 18 16 2h8L2 25" fill="#D3F5FA"/>
            <path d="M4 28c2-10 20-10 22 0" fill={['#CB3932','#F7F8FE','#248E64','#225EA5'][i]}/>
            {i % 2 === 0 && <path d="M8 13C-2 11 5 1 11 6m10 7c10-3 4-12-2-7" fill="#352228"/>}
            <circle cx="15" cy="14" r="8.5" fill={i % 2 ? '#8B5038' : '#A9633E'}/>
            <path d="M6 13Q5 3 15 3t9 10q-4-1-5-4-5 5-13 4" fill="#352228"/>
            <path d="M13 15h.1m6 0h.1" stroke="#291D21" strokeWidth="2" strokeLinecap="round"/>
            <path d="M14 18q2 3 4 0" stroke="#FFEBDE" strokeWidth="1.5" strokeLinecap="round"/>
          </g>
        ))}
        <rect x="164" y="37" width="26" height="63" rx="4" fill="#28526A" stroke="#42332D" strokeWidth="3"/>
        <path d="M177 38v60m-11-31h22" stroke="#FEBF34" strokeWidth="3"/>
        <path d="M197 38h10l12 27h-22Z" fill="#77CBE2" stroke="#48352D" strokeWidth="3"/>
        <path d="M198 53l10-9 2 5-12 11" fill="#CEF3FF"/>
        <path d="M220 56l6-5m0-4v11" stroke="#47342B" strokeWidth="4" strokeLinecap="round"/>
        <rect x="7" y="96" width="256" height="12" rx="5" fill="#283542"/>
        <rect x="67" y="79" width="86" height="19" rx="3" fill="#FFDB59"/>
        <text x="110" y="93" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="1000" fontSize="15" letterSpacing="3" fill="#163556">MOSAI</text>
        <rect x="246" y="78" width="11" height="10" rx="3" fill="#FFFAEA"/>
        <rect x="11" y="80" width="9" height="13" rx="3" fill="#CB3932"/>
      </g>
      {[45, 215].map(x => (
        <g key={x} transform={`translate(${x} 105)`}>
          <circle r="20" fill="#1A2A41"/>
          <circle r="12" fill="#D5E6EA"/>
          <g className="journey-bus__wheel">
            <circle r="8" stroke="#517085" strokeWidth="4" strokeDasharray="4 6.05"/>
            <circle r="3.5" fill="#334A61"/>
          </g>
        </g>
      ))}
    </svg>
  )
}

export function SchoolBuilding({ className }) {
  return (
    <svg className={className} viewBox="0 0 390 176" aria-hidden="true">
      {[23, 348, 375].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i===2 ? 107 : 79})`}>
          <path d="M0 0V82" stroke="#69492D" strokeWidth="7" />
          <ellipse rx={i===2 ? 15 : 22} ry="45" fill="#236C53" />
          <ellipse cx="-4" cy="-10" rx="14" ry="31" fill="#369462" />
        </g>
      ))}
      <path d="M195 66V7" stroke="#425163" strokeWidth="4" />
      <path d="M197 8q15 8 45 3l-6 10 7 10q-25 5-46-3Z" fill="var(--campus-color)"/>
      <path d="M53 90h276v71H53z" fill="#FFF0C6"/>
      <path d="M35 93l28-38h250l32 38" fill="var(--campus-color)"/>
      <path d="M39 93h302M53 156h276" stroke="#9E643E" strokeWidth="7"/>
      {[63, 88, 113, 255, 280, 305].map(x => <rect key={x} x={x} y="108" width="16" height="27" rx="2" fill="#36728A"/>)}
      <path d="M144 162V78l51-39 51 39v84" fill="#FFF8E6"/>
      <path d="M134 85l61-49 61 49" stroke="var(--campus-color)" strokeWidth="12" strokeLinejoin="round" fill="none"/>
      <circle cx="195" cy="84" r="15" stroke="#E5A843" strokeWidth="4" fill="white"/>
      <path d="M195 74v10l7 4" fill="none" stroke="#17395B" strokeWidth="3"/>
      <path d="M175 163v-34a20 20 0 0 1 40 0v34Z" fill="#265475"/>
      <path d="M0 170q0-35 27-26 27-40 52-6 18-20 38 7 32-4 35 25m81 0q5-26 25-21 23-27 48-5 17-41 49-10 33-6 35 36" fill="#1E7654"/>
    </svg>
  )
}
