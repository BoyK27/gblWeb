import projectOperationsDesktop from '../assets/figma/project-operations-desktop.svg';
import projectOperationsMobile from '../assets/figma/project-operations-mobile.svg';
import projectOperationsTablet from '../assets/figma/project-operations-tablet.svg';
import projectSkillsDesktop from '../assets/figma/project-skills-desktop.svg';
import projectSkillsMobile from '../assets/figma/project-skills-mobile.svg';
import projectSkillsTablet from '../assets/figma/project-skills-tablet.svg';
import projectWorkflowDesktop from '../assets/figma/project-workflow-desktop.svg';
import projectWorkflowMobile from '../assets/figma/project-workflow-mobile.svg';
import projectWorkflowTablet from '../assets/figma/project-workflow-tablet.svg';

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'store', label: 'Store', desktopPrefix: 'GBL ' },
  { id: 'insights', label: 'Insights' },
];

export const SERVICES = [
  {
    id: 'software-engineering',
    title: 'Software Development & Engineering',
    description:
      'Custom web and mobile applications, APIs and integrations built to grow with your organisation.',
  },
  {
    id: 'it-transformation',
    title: 'IT & Digital Transformation',
    description:
      'Modernise infrastructure, simplify how teams work and connect the systems you already rely on.',
  },
  {
    id: 'tech-innovation',
    title: 'Technology & Innovation',
    description:
      'Test a new idea with discovery, rapid prototyping and a clear path from concept to delivery.',
  },
  {
    id: 'products-commerce',
    title: 'Technology Products & Commerce',
    description:
      'Choose devices, infrastructure and software that fit the way your teams work.',
  },
  {
    id: 'education-empowerment',
    title: 'Technology Education & Empowerment',
    description:
      'Build practical technical skills through hands-on learning, mentorship and team enablement.',
  },
];

export const PROJECTS = [
  {
    id: 'operations-portal',
    category: 'SOFTWARE ENGINEERING',
    title: 'Operations portal',
    description:
      'A concept for bringing inventory, requests and reporting into one workspace.',
    mediaVariant: 'ops',
    diagrams: {
      desktop: projectOperationsDesktop,
      tablet: projectOperationsTablet,
      mobile: projectOperationsMobile,
    },
  },
  {
    id: 'connected-operations',
    category: 'DIGITAL TRANSFORMATION',
    title: 'Connected operations',
    description:
      'A concept for connecting scattered tools and automating handoffs between teams.',
    mediaVariant: 'workflow',
    diagrams: {
      desktop: projectWorkflowDesktop,
      tablet: projectWorkflowTablet,
      mobile: projectWorkflowMobile,
    },
  },
  {
    id: 'digital-skills-hub',
    category: 'EDUCATION',
    title: 'Digital skills hub',
    description:
      'A concept for delivering practical technology learning and tracking progress.',
    mediaVariant: 'skills',
    diagrams: {
      desktop: projectSkillsDesktop,
      tablet: projectSkillsTablet,
      mobile: projectSkillsMobile,
    },
  },
];

export const STORE_CATEGORIES = [
  {
    id: 'workplace-devices',
    title: 'Workplace devices',
    description: 'Laptops, accessories and peripherals for everyday work.',
  },
  {
    id: 'it-infrastructure',
    title: 'IT infrastructure',
    description:
      'Networking, storage and power equipment for dependable operations.',
  },
  {
    id: 'software-licensing',
    title: 'Software & licensing',
    description: 'Tools for productivity, collaboration and business workflows.',
  },
];

export const INSIGHTS = [
  {
    id: 'custom-software',
    category: 'ENGINEERING',
    title: 'When to build custom software',
    body: 'Start by mapping where off-the-shelf tools break down. Build only where your workflow or integration needs give you a clear reason.',
  },
  {
    id: 'staged-modernisation',
    category: 'DIGITAL TRANSFORMATION',
    title: 'Modernising without a big-bang rollout',
    body: 'Choose one workflow, agree on what improvement looks like and migrate in stages so teams can adapt.',
  },
  {
    id: 'lasting-technology',
    category: 'TECHNOLOGY OPERATIONS',
    title: 'Choosing technology that lasts',
    body: 'Look beyond the purchase price. Support, compatibility and replacement cycles often matter more over the life of a system.',
  },
];

export const FOOTER_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];
