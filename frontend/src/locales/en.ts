import type fr from './fr';

const en: typeof fr = {
  buttons: {
    create: 'Create',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    show: 'Show',
    list: 'List',
    cancel: 'Cancel',
    confirm: 'Are you sure?',
    refresh: 'Refresh',
    logout: 'Log out'
  },
  actions: {
    list: 'List',
    create: 'Create',
    edit: 'Edit',
    show: 'Show'
  },
  notifications: {
    success: 'Success',
    error: 'Error ({{statusCode}})',
    createSuccess: 'Successfully created',
    createError: 'Error while creating ({{statusCode}})',
    editSuccess: 'Successfully edited',
    editError: 'Error while editing ({{statusCode}})',
    deleteSuccess: 'Successfully deleted',
    deleteError: 'Error while deleting ({{statusCode}})'
  },
  pages: {
    login: {
      choosePodProvider: 'Choose the Pod provider that hosts your ActivityPods account',
      podProvidersNotLoaded: 'The list of Pod providers could not be loaded',
      backToLogin: 'Back to login'
    },
    error: {
      404: 'The page you are looking for does not exist.',
      backHome: 'Back home'
    }
  },
  // The texts of the packages speak of a group
  apods: {
    access: {
      canJoin: 'This app is reserved for the members of the organization, which you can join freely.',
      canRequest:
        'This app is reserved for the members of the organization. You can request to join it: an admin will review your request.',
      invited: 'You are invited to join the organization, which will give you access to the app.',
      closed:
        'This app is reserved for the members of the organization, which can only be joined by invitation. Contact one of its admins.'
    }
  },
  app: {
    resources: {
      circles: 'Circles',
      events: 'Calendar',
      tasks: 'Tasks',
      documents: 'Documents',
      members: 'Members'
    },
    common: {
      circle: 'Circle',
      noCircle: 'No circle',
      allCircles: 'All circles',
      search: 'Search',
      name: 'Name',
      title: 'Title',
      description: 'Description',
      createdAt: 'Created on',
      author: 'Author',
      new: 'New',
      seeAll: 'See all',
      webPage: 'Web page',
      webPageHelp: 'Link to an external page (pad, cloud, forum...)',
      invalidUrl: 'Invalid address',
      open: 'Open',
      write: 'Write',
      preview: 'Preview',
      nothingToPreview: 'Nothing to preview',
      login: 'Log in',
      logout: 'Log out'
    },
    layout: {
      settings: 'Settings',
      leaveGroup: 'Leave the group',
      leaveGroupConfirm: 'Leave the group?',
      leaveGroupContent: 'You will no longer have access to the data reserved for its members.',
      leave: 'Leave',
      permissions: 'Permissions',
      noAccessibleData: 'You cannot access any data yet. Ask an admin of the organization to give you access.'
    },
    circles: {
      leadBy: 'Lead',
      affiliates: 'Members',
      empty: 'No circles yet',
      purpose: 'Purpose',
      accountabilities: 'Accountabilities',
      domain: 'Domain',
      channels: 'Communication channels',
      channelsHelp: 'Web addresses, separated by spaces',
      invalidChannel: 'Invalid web address',
      videoCall: 'Video call',
      partOf: 'Part of',
      subCircles: 'Sub-circles',
      upcomingMeetings: 'Upcoming meetings',
      noUpcomingMeeting: 'No meeting planned yet',
      projects: 'Tasks',
      noProject: 'No task linked to this circle',
      documents: 'Documents',
      noDocument: 'No document linked to this circle',
      create: 'New circle',
      edit: 'Edit the circle'
    },
    events: {
      start: 'Start',
      end: 'End',
      endBeforeStart: 'The event must end after it starts',
      noEventThisMonth: 'No events this month',
      create: 'New event',
      edit: 'Edit the event'
    },
    tasks: {
      assignedTo: 'Assigned to',
      allAssignees: 'Everyone',
      status: 'Status',
      allStatuses: 'All statuses',
      dueDate: 'Due date',
      create: 'New task',
      edit: 'Edit the task'
    },
    documents: {
      create: 'New document',
      edit: 'Edit the document'
    },
    members: {
      leads: 'Lead of',
      memberOf: 'Member of',
      tasks: 'Tasks',
      noTask: 'No task',
      suggestionMakePublic: 'The profiles of the members are now public: make yours visible by everyone',
      makePublicHelp: 'Otherwise, your profile stays visible by the members only, and visitors do not see it.',
      makePublic: 'Make public',
      noMember: 'No member has shared a profile yet',
      suggestion: 'You are not in the list of members yet. Choose a profile to appear in it',
      suggestionPublic:
        'You are not in the list of members (visible by everyone) yet. Choose a profile to appear in it',
      suggestionHelp: 'Choose the profile to share, or create one for this organization.',
      chooseProfile: 'Choose a profile',
      modalTitle: 'Welcome to the organization!',
      ignore: 'Ignore',
      later: 'Later',
      sharedProfile: 'You appear with the profile "{{label}}"',
      changeProfile: 'Change',
      note: 'About',
      webId: 'Identifier'
    }
  }
};

export default en;
