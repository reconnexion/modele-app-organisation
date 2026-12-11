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
    logout: 'Log out',
    share: 'Share'
  },
  groups: {
    join: 'Join',
    acceptInvitation: 'Accept the invitation',
    requestToJoin: 'Request to join',
    sendRequest: 'Send the request',
    requestMessage: 'A message for the admins (optional)',
    requestSent: 'Request sent',
    cancelRequest: 'Cancel your request to join?',
    cancelRequestOk: 'Cancel the request',
    keepRequest: 'Keep it',
    joined: 'You are now a member of the group'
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
    access: {
      login: 'Log in to access the app.',
      canJoin: 'This app is reserved for the members of the organization, which you can join freely.',
      canRequest:
        'This app is reserved for the members of the organization. You can request to join it: an admin will review your request.',
      requested: 'Your request to join has been sent. You will have access to the app as soon as an admin accepts it.',
      invited: 'You are invited to join the organization, which will give you access to the app.',
      closed:
        'This app is reserved for the members of the organization, which can only be joined by invitation. Contact one of its admins.'
    },
    configure: {
      title: 'Configure the app',
      podProvider: 'Pod provider',
      storage: 'Collective Pod',
      settings: 'Settings',
      startOver: 'Start over',
      rejected: 'The registration of the app was rejected. You may choose another collective Pod.',
      podProviderIntro:
        'The data of this app will be stored in a collective Pod that you will own, on a Pod provider. Choose the Pod provider and log in with your account, or create one.',
      signup: 'Create an account',
      loggedInAs: 'Logged in as',
      storageIntro:
        'Now choose the collective Pod of the app on your Pod provider: one you already manage, or a new one, which you will own.',
      chooseStorage: 'Choose the collective Pod',
      switchAccount: 'Switch account',
      settingsIntro:
        'The app is registered on the collective Pod. Check its name and description, which the members will see.',
      icon: 'Icon',
      iconHelp: 'The one of the collective Pod, which can be changed in its public profile on the Pod provider.',
      noIcon: 'None',
      finish: 'Finish',
      notConfigured: 'This app is not configured yet'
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
