export type Profile = {
    id: string;
    email: string;
    full_name: string | null;
    role: 'organizer' | 'participant';
    points: number;
    avatar_url: string | null;
    created_at: string;
};

export type Event = {
    id: string;
    title: string;
    description: string | null;
    venue: string | null;
    date: string | null;
    time: string | null;
    capacity: number | null;
    poster_url: string | null;
    organizer_id: string;
    status: 'upcoming' | 'ongoing' | 'past';
    created_at: string;
};

export type Registration = {
    id: string;
    event_id: string;
    user_id: string;
    status: 'registered' | 'waitlisted' | 'cancelled';
    created_at: string;
    event?: Event;
    user?: Profile;
};

export type Attendance = {
    id: string;
    event_id: string;
    user_id: string;
    scanned_at: string;
    scanned_by: string;
};

export type Feedback = {
    id: string;
    event_id: string;
    user_id: string;
    rating: number;
    comment: string;
    sentiment: string | null;
    created_at: string;
};

export type Volunteer = {
    id: string;
    event_id: string;
    user_id: string;
    task: string;
    status: 'assigned' | 'completed';
};

export type Badge = {
    id: string;
    name: string;
    description: string;
    icon_url: string;
};

export type Notification = {
    id: string;
    user_id: string;
    title: string;
    message: string;
    read: boolean;
    created_at: string;
};
