// The guide and the starter checklist share stable step IDs.
const steps = [
  {
    id:'idea', title:'Choose a project idea', icon:'Lightbulb', tone:'yellow',
    intro:'Start with something you notice every day. Turn it into one question you can answer with the time and materials you have.',
    actions:[
      'Read the assignment. Check what you must hand in, how it will be marked and when it is due.',
      'List three things you are curious about. Pick one you can investigate or make with the tools available.',
      'Limit your goal to one result. For example, “Build a paper bridge that can hold ten coins across a 20 cm gap.”'
    ],
    outcome:'Write your question, clear goal and deadline in the planner.',
    link:'ideas', label:'Browse ideas'
  },
  {
    id:'research', title:'Research your topic', icon:'BookOpen', tone:'purple',
    intro:'Find out what people already know, then decide what your own project will add.',
    actions:[
      'Search using two or three specific terms. For a bridge project, try “folded paper bridge strength”.',
      'Compare at least two useful sources. Who wrote them? When? Do they explain the evidence behind the claim?',
      'Save the author, title, date and link or page number. Close the source, explain the idea in your own words, then check your explanation.'
    ],
    outcome:'Record two findings with sources and one question to test yourself.',
    link:'notes', label:'Take notes'
  },
  {
    id:'make', title:'Build a first version', icon:'PencilRuler', tone:'blue',
    intro:'Make the smallest version that can answer your question. A rough model, a short draft or a working screen is enough to begin.',
    actions:[
      'Draw the main parts. For a report, outline your sections. For a model, label the materials and dimensions.',
      'Turn the work into tasks small enough to finish in one sitting. Start with the part most likely to cause trouble.',
      'Try one design. Keep a photo, sketch or dated note of your decisions, including anything that went wrong.'
    ],
    outcome:'Keep a first version you can show someone and a record of how you made it.',
    link:'planner', label:'Plan tasks'
  },
  {
    id:'test', title:'Test and improve', icon:'FlaskConical', tone:'green',
    intro:'Compare what happened with your original goal. Unexpected results can give you the best ideas for a change.',
    actions:[
      'Choose a measure of success before testing. For a bridge, count the coins it supports. For a story, ask a reader to retell the ending.',
      'Repeat the test under similar conditions. Write down each result, including failures.',
      'Change one thing and try again. Compare the two versions and explain what you would still like to improve.'
    ],
    outcome:'Make a short before-and-after table or paragraph with evidence.',
    link:'notes', label:'Record results'
  },
  {
    id:'present', title:'Prepare your presentation', icon:'Presentation', tone:'peach',
    intro:'Tell the story of your question, your method and what you found. Show your own work as evidence.',
    actions:[
      'Open with your question. Use a sketch, photo or chart to show the most important step or result.',
      'Explain one challenge, how you handled it and one limit of your findings. Credit borrowed images and ideas beside them.',
      'Include your references. Rehearse with a timer, check your files on the presentation device and keep a backup.'
    ],
    outcome:'Check your final work against the assignment and submit it before the deadline.',
    link:'notes', label:'Review sources'
  }
]

const ideas = [
  {title:'Paper bridge challenge', subject:'Engineering', icon:'Ruler', tone:'blue',
    goal:'Find out which paper fold holds the most coins across a gap using the same amount of paper.',
    first:'Place two books 20 cm apart and test one flat sheet as a starting point.'},
  {title:'A tiny seed lab', subject:'Science', icon:'Sprout', tone:'green',
    goal:'Compare how mung bean seedlings grow in bright and shaded spots while keeping water and soil the same.',
    first:'Label two cups, add equal amounts of soil and plant three seeds in each.'},
  {title:'Study break timer', subject:'Technology', icon:'Timer', tone:'purple',
    goal:'Build a simple countdown timer in Scratch or JavaScript that switches between study and rest.',
    first:'Sketch a screen with time remaining, a start button and a reset button.'},
  {title:'Where does my time go?', subject:'Math & data', icon:'ChartColumn', tone:'peach',
    goal:'Track a week of activities and use a bar chart to compare study, travel, sleep and free time.',
    first:'Make a table with one row for each day and a column for each activity.'},
  {title:'My street, then and now', subject:'Society', icon:'Landmark', tone:'yellow',
    goal:'Create a timeline showing how one familiar street has changed through photos, maps and local memories.',
    first:'Pick one landmark and find a dated older photo you have permission to use.'},
  {title:'A story in six frames', subject:'Arts & language', icon:'Palette', tone:'purple',
    goal:'Tell an original story in six silent comic panels using expressions, colour and movement.',
    first:'Write one sentence about a character, a problem and a surprise ending.'},
  {title:'Which cup stays warm?', subject:'Science', icon:'FlaskConical', tone:'peach',
    goal:'Test which wrapping material slows cooling most by tracking the temperature of warm water in identical cups.',
    first:'Choose two materials and make a results table with a column for an unwrapped cup.'},
  {title:'Classroom recycling audit', subject:'Math & data', icon:'Recycle', tone:'green',
    goal:'Count visible types of packaging over five days and make a chart suggesting one way to reduce waste.',
    first:'Prepare a tally sheet for paper, plastic, metal and other packaging. Count without handling waste.'},
  {title:'Local language phrasebook', subject:'Arts & language', icon:'Languages', tone:'blue',
    goal:'Design a pocket guide with everyday phrases in two languages, including pronunciation and when to use each phrase.',
    first:'List five greetings and ask a fluent speaker to check your translations.'},
  {title:'A quiz for revision', subject:'Technology', icon:'CodeXml', tone:'green',
    goal:'Make a five-question quiz in Python or Scratch that explains each answer and shows a final score.',
    first:'Write one question with three answer choices and a short explanation for the right one.'},
  {title:'A map of quiet places', subject:'Society', icon:'MapPinned', tone:'peach',
    goal:'Map noise levels around school at different times to recommend places for quiet reading.',
    first:'Choose three shared spaces and define a simple quiet, moderate or loud rating scale.'},
  {title:'Wind-powered wheels', subject:'Engineering', icon:'Flag', tone:'blue',
    goal:'Build a small sail car from reused materials and compare how far two sail shapes move it in the same breeze.',
    first:'Sketch a cardboard base with two axles and mark where a paper sail will stand.'}
]

const tips = [
  'Start each task with an action word like “sketch”, “compare” or “build”.',
  'If a task feels too big, split it into two things you can finish today.',
  'Save a source as soon as you use it. Finding the same page later can take longer than you think.',
  'Leave a day before the deadline to check your work and practise presenting.',
  'Keep a photo or a short note about your first attempt. It can help you explain what changed.',
  'Try explaining your goal to a friend in one sentence. Which words could you simplify?'
]
