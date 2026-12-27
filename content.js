/* ─────────────────────────────────────────────────────────────
   YOUR SITE'S CONTENT. This is the only file you need to edit.

   • Change the words between the quotes. Keep the quotes and commas.
   • Graphics: put files in the "images" folder beside this one, then list
     them in a folder under work, e.g.
     { title: "Campaign posters", note: "Spring 2026", images: ["images/poster-1.png", "images/poster-2.png"] }
     A folder with images: [] shows empty frames until you add some.
   • Interests can have a picture too:  image: "images/harbour.jpg"
     Leave image: "" and the site paints a sculpture there instead.
   • Copy a { … }, block to add an item. Delete one to remove it.
   • Empty a whole list, like items: [], and that page leaves the menu.
   ───────────────────────────────────────────────────────────── */
window.SITE = {

  name: "Lily Seidel",               // stands in the water on the home page
  role: "Public policy, politics and design",
  intro: "I turn complex policy into something people can see, understand and act on.",

  look: {
    hue: 0,                          // turns every colour in the world: try 40, 120, 200 or 300
    enterScreen: true,               // the opening "Enter" screen
    sound: true                      // soft, generated music (only plays if the visitor asks)
  },

  work: {
    menu: "Work",
    title: "Selected work",
    folders: [                       // each folder opens its own page of graphics
      { title: "Folder 1", note: "", images: [] },
      { title: "Folder 2", note: "", images: [] },
      { title: "Folder 3", note: "", images: [] },
      { title: "Folder 4", note: "", images: [] },
      { title: "Folder 5", note: "", images: [] },
      { title: "Folder 6", note: "", images: [] }
    ]
  },

  now: {
    menu: "Now",
    title: "On the go",
    intro: "What I'm studying and working on at the moment.",
    items: [                         // mark: the big text. Or use  progress: 0 to 100  to set the water level
      { title: "Public Policy at Georgia Tech", stage: "Expected graduation", mark: "2029", note: "Bachelor of Science, with a minor in Law, Science, and Technology." },
      { title: "Karen for Georgia", stage: "Creative Director since", mark: "2026", note: "Designing accessible graphics for state policy issues, fundraising and social media." },
      { title: "Executive Governmental Committee", stage: "Secretary since", mark: "2026", note: "Planning and running Georgia Tech speaker series events." }
    ]
  },

  abilities: {
    menu: "Abilities",
    title: "What I can do",
    intro: "I study public policy at Georgia Tech. I've worked in the Georgia House and on campaigns, where I research, write, design and talk with voters.",
    items: [
      { name: "Legislative research", detail: "Following committee meetings closely and briefing multiple offices in clear, digestible summaries.", tools: "Legislative research and briefings, committee documentation, R (intermediate)" },
      { name: "Policy design", detail: "Turning policy issues and data into graphics that voters and constituents can understand.", tools: "Adobe Photoshop, Express and Premiere Pro (intermediate)" },
      { name: "Constituent outreach", detail: "Door-to-door canvassing, community outreach and public engagement, including more than 500 residents reached in person.", tools: "English (native), Spanish (intermediate)" },
      { name: "Digital advertising", detail: "Setting up, targeting and optimizing ads across Google search, websites and social media.", tools: "Google search, web and social media advertising" },
      { name: "Events and logistics", detail: "Taking speaker events and student programs from planning to the day itself.", tools: "Run-of-show materials, Microsoft Office (proficient)" }
    ],
    moreTitle: "Education and honors",
    more: [
      { name: "Georgia Institute of Technology", note: "B.S. in Public Policy, minor in Law, Science, and Technology. GPA 4.0. Expected 2029." },
      { name: "Georgia State University", note: "B.S. in Political Science. GPA 4.0. June 2025 to August 2026." },
      { name: "Honors", note: "House Resolution 1847. President's List, Summer 2025 to Spring 2026." }
    ]
  },

  interests: {
    menu: "Interests",
    title: "Things I drift towards",
    items: [
      { name: "Equitable government access", note: "Making government reachable for everyone.", image: "" },
      { name: "AI and economic disparities", note: "The role AI plays in who gets ahead and who gets left behind.", image: "" },
      { name: "Technology for food deserts", note: "How technology supports communities without easy access to fresh food.", image: "" },
      { name: "AI in governance", note: "", image: "" },
      { name: "Legislative disparities", note: "", image: "" },
      { name: "Policy analysis", note: "", image: "" },
      { name: "Debate", note: "", image: "" },
      { name: "International affairs", note: "", image: "" }
    ]
  },

  contact: {
    menu: "Contact",
    title: "Come by, the light is on",
    text: "Write to me about policy, campaigns, design or any of the interests you found here.",
    email: "laseid5@gmail.com",
    resume: "",                      // e.g. "resume.pdf"
    links: [
      { label: "LinkedIn",  url: "https://www.linkedin.com/in/lily-seidel" }
    ]
  }
};

/* Your earlier Work entries, kept safe here. Nothing on the site shows them at the moment. */
window.SAVED_ROLES = [
    {
      title: "Georgia House of Representatives", type: "Government", year: "2026",
      summary: "Legislative Intern for three House members in the 2026 session.",
      role: "Legislative Intern, 2026 Legislative Session", where: "Atlanta, GA", dates: "January to May 2026",
      story: [
        "I supported legislative operations for Reps. Karen Lupton, Shea Roberts and Marvin Lim, with direct exposure to policymaking throughout the session.",
        "I attended and documented committee meetings, then turned the key points of debate into clear, digestible summaries for multiple offices.",
        "I developed and ran outreach, social media strategy and event coordination to expand public engagement.",
        "I also organized and led the Leadership Training Program, coordinating student access to legislative proceedings and civic leadership training."
      ],
    },
    {
      title: "Karen for Georgia", type: "Campaign", year: "2026",
      summary: "Creative Director, making state policy easier to see and understand.",
      role: "Creative Director", where: "Chamblee, GA", dates: "January 2026 to present",
      story: [
        "I translate complex state policy issues and fundraising operations into original, accessible graphic designs that strengthen constituent engagement and comprehension.",
        "I convert Rep. Lupton's platform priorities into clean, recognizable social media designs.",
        "I work directly with Rep. Lupton and the campaign chief of staff to optimize social media posting routines."
      ],
    },
    {
      title: "Mary Frances Williams campaign", type: "Campaign", year: "2026",
      summary: "Campaign Assistant, on doorsteps and online.",
      role: "Campaign Assistant, Friends and Neighbors of Mary Frances Williams", where: "Marietta, GA", dates: "April to June 2026",
      story: [
        "I directed daily door-to-door canvassing and community outreach, personally distributing campaign literature to more than 500 residents and building relationships with diverse voter populations.",
        "I managed setup, targeting and optimization of online advertising across Google search, websites and social media.",
        "I turned legislative priorities and policy data into graphics that improved voter understanding of the campaign's priorities."
      ],
    },
    {
      title: "Executive Governmental Committee", type: "Campus", year: "2026",
      summary: "Secretary at Georgia Tech, organizing the speaker series.",
      role: "Secretary", where: "Georgia Tech, Atlanta, GA", dates: "2026 to present",
      story: [
        "I organize and draft speaker series events, coordinating programming and logistics from planning to execution.",
        "I manage committee documents and run-of-show materials, and serve as official timekeeper so meetings and programs stay on time and on agenda.",
        "On the day, I help run events on site, supporting speakers, attendees and committee leadership."
      ],
    }
  ];
