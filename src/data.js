// Sample data for the TikTok clone
export const VIDEOS = [
    {
        id: '1',
        uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        user: {
            id: 'u1',
            username: 'ahmed_gamer',
            displayName: 'أحمد',
            avatar: 'https://i.pravatar.cc/150?img=11',
            verified: true,
        },
        description: '🔥 أفضل لحظات اللعب هذا الأسبوع! شاركوني رأيكم 🎮',
        music: '♫ Original Sound - ahmed_gamer',
        likes: 45200,
        comments: 1832,
        shares: 892,
        bookmarks: 3401,
        isLiked: false,
        isBookmarked: false,
    },
    {
        id: '2',
        uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        user: {
            id: 'u2',
            username: 'sara_lifestyle',
            displayName: 'سارة',
            avatar: 'https://i.pravatar.cc/150?img=5',
            verified: true,
        },
        description: 'يوم كامل معي ✨ روتيني الصباحي #lifestyle #morning',
        music: '♫ Aesthetic Vibes - Trending',
        likes: 128000,
        comments: 5621,
        shares: 2341,
        bookmarks: 8920,
        isLiked: false,
        isBookmarked: false,
    },
    {
        id: '3',
        uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        user: {
            id: 'u3',
            username: 'chef_khalid',
            displayName: 'خالد الطباخ',
            avatar: 'https://i.pravatar.cc/150?img=12',
            verified: false,
        },
        description: '🍕 وصفة بيتزا سهلة وسريعة! جربوها وقولولي شو صار 😂',
        music: '♫ Cooking Time - chef_khalid',
        likes: 67800,
        comments: 3210,
        shares: 1567,
        bookmarks: 12300,
        isLiked: false,
        isBookmarked: false,
    },
    {
        id: '4',
        uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        user: {
            id: 'u4',
            username: 'travel_nora',
            displayName: 'نورة المسافرة',
            avatar: 'https://i.pravatar.cc/150?img=9',
            verified: true,
        },
        description: '🌍 أجمل مكان زرته في حياتي! لازم تروحون 😍 #travel #explore',
        music: '♫ Adventure Awaits - Trending',
        likes: 234000,
        comments: 8923,
        shares: 5672,
        bookmarks: 19200,
        isLiked: false,
        isBookmarked: false,
    },
    {
        id: '5',
        uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        user: {
            id: 'u5',
            username: 'funny_omar',
            displayName: 'عمر الكوميدي',
            avatar: 'https://i.pravatar.cc/150?img=15',
            verified: false,
        },
        description: '😂😂 لما أمك تقولك قوم صلي وانت نايم #comedy #funny',
        music: '♫ Funny Moments - funny_omar',
        likes: 891000,
        comments: 23400,
        shares: 15600,
        bookmarks: 45000,
        isLiked: false,
        isBookmarked: false,
    },
];

export const COMMENTS_DATA = {
    '1': [
        { id: 'c1', user: 'محمد', avatar: 'https://i.pravatar.cc/50?img=3', text: 'ياخي عجبتني كثير 🔥🔥', likes: 234, time: '2س', isLiked: false },
        { id: 'c2', user: 'فاطمة', avatar: 'https://i.pravatar.cc/50?img=4', text: 'أنا بعد ألعب هالقيم 😍', likes: 89, time: '1س', isLiked: false },
        { id: 'c3', user: 'عبدالله', avatar: 'https://i.pravatar.cc/50?img=6', text: 'وش اسم اللعبة؟', likes: 45, time: '45د', isLiked: false },
        { id: 'c4', user: 'ريم', avatar: 'https://i.pravatar.cc/50?img=7', text: 'مستواك تطور كثير ماشاء الله', likes: 567, time: '30د', isLiked: false },
        { id: 'c5', user: 'يوسف', avatar: 'https://i.pravatar.cc/50?img=8', text: 'علمني 😭😭', likes: 123, time: '15د', isLiked: false },
    ],
    '2': [
        { id: 'c6', user: 'لمى', avatar: 'https://i.pravatar.cc/50?img=10', text: 'روتينك يحمس! ❤️', likes: 890, time: '3س', isLiked: false },
        { id: 'c7', user: 'أمل', avatar: 'https://i.pravatar.cc/50?img=13', text: 'من وين الفستان؟ 👗', likes: 234, time: '2س', isLiked: false },
        { id: 'c8', user: 'هند', avatar: 'https://i.pravatar.cc/50?img=14', text: 'ماشاء الله عليك 🌟', likes: 456, time: '1س', isLiked: false },
    ],
    '3': [
        { id: 'c9', user: 'سلطان', avatar: 'https://i.pravatar.cc/50?img=16', text: 'جربتها طلعت لذيذة! 🍕', likes: 1200, time: '5س', isLiked: false },
        { id: 'c10', user: 'مريم', avatar: 'https://i.pravatar.cc/50?img=17', text: 'أبي الوصفة كاملة بليز 🙏', likes: 345, time: '3س', isLiked: false },
    ],
    '4': [
        { id: 'c11', user: 'فهد', avatar: 'https://i.pravatar.cc/50?img=18', text: 'وين هالمكان؟! 😍', likes: 2300, time: '4س', isLiked: false },
        { id: 'c12', user: 'دانة', avatar: 'https://i.pravatar.cc/50?img=19', text: 'حلم حياتي أسافر هناك ✈️', likes: 678, time: '2س', isLiked: false },
    ],
    '5': [
        { id: 'c13', user: 'بدر', avatar: 'https://i.pravatar.cc/50?img=20', text: '😂😂😂😂 متت من الضحك', likes: 5600, time: '1س', isLiked: false },
        { id: 'c14', user: 'نوف', avatar: 'https://i.pravatar.cc/50?img=21', text: 'هذا أنا كل يوم 💀', likes: 3400, time: '45د', isLiked: false },
        { id: 'c15', user: 'تركي', avatar: 'https://i.pravatar.cc/50?img=22', text: 'سوي بارت 2 بليييز', likes: 890, time: '30د', isLiked: false },
    ],
};

export const formatCount = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
};
