// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Daily Wisdom: the quotes, Bible verses, words and jokes, and the rules
// for choosing each day's set. Shared by the Linux, phone, Windows and web app.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Bible verses are from the King James Version (public domain).
// Word definitions and examples were written for this app.
"use strict";
var VERSION = "1.0.0";

// [quote, who said it]
var QUOTES = [
  ["The best and most beautiful things in the world cannot be seen or even touched. They must be felt with the heart.", "Helen Keller"],
  ["Alone we can do so little; together we can do so much.", "Helen Keller"],
  ["Keep your face to the sunshine and you cannot see a shadow.", "Helen Keller"],
  ["Walking with a friend in the dark is better than walking alone in the light.", "Helen Keller"],
  ["Although the world is full of suffering, it is also full of the overcoming of it.", "Helen Keller"],
  ["Optimism is the faith that leads to achievement. Nothing can be done without hope and confidence.", "Helen Keller"],
  ["Life is either a daring adventure or nothing.", "Helen Keller"],
  ["Character cannot be developed in ease and quiet.", "Helen Keller"],
  ["Access to communication in the widest sense is access to knowledge.", "Louis Braille"],
  ["Oh, what a happy soul I am, although I cannot see!", "Fanny Crosby"],
  ["Just because a man lacks the use of his eyes doesn't mean he lacks vision.", "Stevie Wonder"],
  ["Darkness cannot drive out darkness; only light can do that. Hate cannot drive out hate; only love can do that.", "Martin Luther King Jr."],
  ["The time is always right to do what is right.", "Martin Luther King Jr."],
  ["If you can't fly then run, if you can't run then walk, if you can't walk then crawl, but whatever you do you have to keep moving forward.", "Martin Luther King Jr."],
  ["Well done is better than well said.", "Benjamin Franklin"],
  ["Lost time is never found again.", "Benjamin Franklin"],
  ["Never put off till tomorrow what you can do today.", "Thomas Jefferson"],
  ["Genius is one percent inspiration and ninety-nine percent perspiration.", "Thomas Edison"],
  ["Imagination is more important than knowledge.", "Albert Einstein"],
  ["Life is like riding a bicycle. To keep your balance, you must keep moving.", "Albert Einstein"],
  ["Try not to become a man of success, but rather try to become a man of value.", "Albert Einstein"],
  ["With malice toward none, with charity for all.", "Abraham Lincoln"],
  ["The only thing we have to fear is fear itself.", "Franklin D. Roosevelt"],
  ["Do what you can, with what you have, where you are.", "Theodore Roosevelt"],
  ["Keep your eyes on the stars, and your feet on the ground.", "Theodore Roosevelt"],
  ["Ask not what your country can do for you; ask what you can do for your country.", "John F. Kennedy"],
  ["Change is the law of life.", "John F. Kennedy"],
  ["You must do the thing you think you cannot do.", "Eleanor Roosevelt"],
  ["Not all those who wander are lost.", "J. R. R. Tolkien"],
  ["Hope is the thing with feathers that perches in the soul.", "Emily Dickinson"],
  ["This above all: to thine own self be true.", "William Shakespeare"],
  ["Though she be but little, she is fierce.", "William Shakespeare"],
  ["Love all, trust a few, do wrong to none.", "William Shakespeare"],
  ["What's in a name? That which we call a rose by any other name would smell as sweet.", "William Shakespeare"],
  ["Education is the most powerful weapon which you can use to change the world.", "Nelson Mandela"],
  ["The weak can never forgive. Forgiveness is the attribute of the strong.", "Mahatma Gandhi"],
  ["Where there is love there is life.", "Mahatma Gandhi"],
  ["In a gentle way, you can shake the world.", "Mahatma Gandhi"],
  ["A friend is someone who knows all about you and still loves you.", "Elbert Hubbard"],
  ["The only way to have a friend is to be one.", "Ralph Waldo Emerson"],
  ["Write it on your heart that every day is the best day in the year.", "Ralph Waldo Emerson"],
  ["Adopt the pace of nature: her secret is patience.", "Ralph Waldo Emerson"],
  ["It is not length of life, but depth of life.", "Ralph Waldo Emerson"],
  ["Courage is resistance to fear, mastery of fear, not absence of fear.", "Mark Twain"],
  ["Always do right. This will gratify some people and astonish the rest.", "Mark Twain"],
  ["The best way to cheer yourself up is to try to cheer somebody else up.", "Mark Twain"],
  ["Well begun is half done.", "Aristotle"],
  ["The beginning is the most important part of the work.", "Plato"],
  ["Patience is the companion of wisdom.", "Saint Augustine"],
  ["Faith is to believe what you do not see; the reward of this faith is to see what you believe.", "Saint Augustine"],
  ["God loves each of us as if there were only one of us.", "Saint Augustine"],
  ["Courage is not simply one of the virtues, but the form of every virtue at the testing point.", "C. S. Lewis"],
  ["Never give in, never give in, never, never, never, never.", "Winston Churchill"],
  ["Nothing in life is to be feared, it is only to be understood.", "Marie Curie"],
  ["Act as if what you do makes a difference. It does.", "William James"],
  ["Happiness is not something ready made. It comes from your own actions.", "The Dalai Lama"],
  ["Be kind whenever possible. It is always possible.", "The Dalai Lama"],
  ["Our greatest glory is not in never falling, but in rising every time we fall.", "Oliver Goldsmith"],
  ["When we are no longer able to change a situation, we are challenged to change ourselves.", "Viktor Frankl"],
  ["No act of kindness, no matter how small, is ever wasted.", "Aesop"],
  ["Slow and steady wins the race.", "Aesop"],
  ["United we stand, divided we fall.", "Aesop"],
  ["Gratitude is not only the greatest of virtues, but the parent of all the others.", "Cicero"],
  ["If you have a garden and a library, you have everything you need.", "Cicero"],
  ["The happiness of your life depends upon the quality of your thoughts.", "Marcus Aurelius"],
  ["Waste no more time arguing what a good man should be. Be one.", "Marcus Aurelius"],
  ["Very little is needed to make a happy life.", "Marcus Aurelius"],
  ["Luck is what happens when preparation meets opportunity.", "Seneca"],
  ["Wherever there is a human being, there is an opportunity for a kindness.", "Seneca"],
  ["First say to yourself what you would be; and then do what you have to do.", "Epictetus"],
  ["No great thing is created suddenly.", "Epictetus"],
  ["Nature does not hurry, yet everything is accomplished.", "Lao Tzu"],
  ["The journey of a thousand miles begins with a single step.", "Lao Tzu"],
  ["Isn't it nice to think that tomorrow is a new day with no mistakes in it yet?", "L. M. Montgomery"],
  ["I'm so glad I live in a world where there are Octobers.", "L. M. Montgomery"],
  ["The more that you read, the more things you will know.", "Dr. Seuss"],
  ["Today you are You, that is truer than true. There is no one alive who is Youer than You.", "Dr. Seuss"],
  ["A person's a person, no matter how small.", "Dr. Seuss"],
  ["Keep your fears to yourself, but share your courage with others.", "Robert Louis Stevenson"],
  ["Whoever is happy will make others happy too.", "Anne Frank"],
  ["How wonderful it is that nobody need wait a single moment before starting to improve the world.", "Anne Frank"],
  ["Worry does not empty tomorrow of its sorrow, it empties today of its strength.", "Corrie ten Boom"],
  ["There is no pit so deep that God's love is not deeper still.", "Betsie ten Boom"],
  ["Visit many good books, but live in the Bible.", "Charles Spurgeon"],
  ["Character is what a man is in the dark.", "D. L. Moody"],
  ["If you want to lift yourself up, lift up someone else.", "Booker T. Washington"],
  ["Never let the fear of striking out keep you from playing the game.", "Babe Ruth"],
  ["A life is not important except in the impact it has on other lives.", "Jackie Robinson"],
  ["There's no person in the whole world like you, and I like you just the way you are.", "Fred Rogers"],
  ["Look for the helpers. You will always find people who are helping.", "Fred Rogers"],
  ["Try to be a rainbow in someone's cloud.", "Maya Angelou"],
  ["Nothing will work unless you do.", "Maya Angelou"],
  ["The most effective way to do it, is to do it.", "Amelia Earhart"],
  ["If I have seen further it is by standing on the shoulders of Giants.", "Isaac Newton"],
  ["Constant kindness can accomplish much.", "Albert Schweitzer"],
  ["Make each day your masterpiece.", "John Wooden"],
  ["No one is useless in this world who lightens the burdens of another.", "Charles Dickens"],
  ["I am not afraid of storms, for I am learning how to sail my ship.", "Louisa May Alcott"],
  ["In three words I can sum up everything I've learned about life: it goes on.", "Robert Frost"],
  ["Even if you're on the right track, you'll get run over if you just sit there.", "Will Rogers"],
  ["Fall seven times, stand up eight.", "Japanese proverb"],
  ["If you want to go fast, go alone. If you want to go far, go together.", "African proverb"],
  ["The best time to plant a tree was twenty years ago. The second best time is now.", "Chinese proverb"],
  ["Little by little, one travels far.", "Spanish proverb"],
  ["Where there's a will, there's a way.", "English proverb"],
  ["Many hands make light work.", "English proverb"]
];

// [verse, reference] - King James Version
var VERSES = [
  ["This is the day which the LORD hath made; we will rejoice and be glad in it.", "Psalm 118:24"],
  ["For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.", "John 3:16"],
  ["The LORD is my shepherd; I shall not want.", "Psalm 23:1"],
  ["I can do all things through Christ which strengtheneth me.", "Philippians 4:13"],
  ["For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.", "Jeremiah 29:11"],
  ["Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.", "Proverbs 3:5-6"],
  ["And we know that all things work together for good to them that love God, to them who are the called according to his purpose.", "Romans 8:28"],
  ["But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.", "Isaiah 40:31"],
  ["Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.", "Joshua 1:9"],
  ["God is our refuge and strength, a very present help in trouble.", "Psalm 46:1"],
  ["Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.", "Psalm 46:10"],
  ["Come unto me, all ye that labour and are heavy laden, and I will give you rest.", "Matthew 11:28"],
  ["For we walk by faith, not by sight.", "2 Corinthians 5:7"],
  ["Now faith is the substance of things hoped for, the evidence of things not seen.", "Hebrews 11:1"],
  ["And now abideth faith, hope, charity, these three; but the greatest of these is charity.", "1 Corinthians 13:13"],
  ["It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.", "Lamentations 3:22-23"],
  ["Thy word is a lamp unto my feet, and a light unto my path.", "Psalm 119:105"],
  ["A merry heart doeth good like a medicine: but a broken spirit drieth the bones.", "Proverbs 17:22"],
  ["But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance: against such there is no law.", "Galatians 5:22-23"],
  ["And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ's sake hath forgiven you.", "Ephesians 4:32"],
  ["Ye are the light of the world. A city that is set on an hill cannot be hid.", "Matthew 5:14"],
  ["Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.", "Matthew 5:16"],
  ["Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself. Sufficient unto the day is the evil thereof.", "Matthew 6:34"],
  ["Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you.", "Matthew 7:7"],
  ["Therefore all things whatsoever ye would that men should do to you, do ye even so to them: for this is the law and the prophets.", "Matthew 7:12"],
  ["But Jesus beheld them, and said unto them, With men this is impossible; but with God all things are possible.", "Matthew 19:26"],
  ["Jesus said unto him, Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind.", "Matthew 22:37"],
  ["And the second is like, namely this, Thou shalt love thy neighbour as thyself. There is none other commandment greater than these.", "Mark 12:31"],
  ["And the light shineth in darkness; and the darkness comprehended it not.", "John 1:5"],
  ["Then spake Jesus again unto them, saying, I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.", "John 8:12"],
  ["He answered and said, Whether he be a sinner or no, I know not: one thing I know, that, whereas I was blind, now I see.", "John 9:25"],
  ["A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another.", "John 13:34"],
  ["Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.", "John 14:6"],
  ["Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.", "John 14:27"],
  ["These things I have spoken unto you, that in me ye might have peace. In the world ye shall have tribulation: but be of good cheer; I have overcome the world.", "John 16:33"],
  ["Rejoicing in hope; patient in tribulation; continuing instant in prayer.", "Romans 12:12"],
  ["Be not overcome of evil, but overcome evil with good.", "Romans 12:21"],
  ["Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.", "Romans 15:13"],
  ["For I am persuaded, that neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come, nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.", "Romans 8:38-39"],
  ["But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.", "Romans 5:8"],
  ["Let all your things be done with charity.", "1 Corinthians 16:14"],
  ["And he said unto me, My grace is sufficient for thee: for my strength is made perfect in weakness. Most gladly therefore will I rather glory in my infirmities, that the power of Christ may rest upon me.", "2 Corinthians 12:9"],
  ["While we look not at the things which are seen, but at the things which are not seen: for the things which are seen are temporal; but the things which are not seen are eternal.", "2 Corinthians 4:18"],
  ["Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.", "2 Corinthians 5:17"],
  ["And let us not be weary in well doing: for in due season we shall reap, if we faint not.", "Galatians 6:9"],
  ["Bear ye one another's burdens, and so fulfil the law of Christ.", "Galatians 6:2"],
  ["For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.", "Ephesians 2:8"],
  ["Finally, my brethren, be strong in the Lord, and in the power of his might.", "Ephesians 6:10"],
  ["Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.", "Philippians 4:6"],
  ["And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.", "Philippians 4:7"],
  ["Rejoice in the Lord alway: and again I say, Rejoice.", "Philippians 4:4"],
  ["Finally, brethren, whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report; if there be any virtue, and if there be any praise, think on these things.", "Philippians 4:8"],
  ["Being confident of this very thing, that he which hath begun a good work in you will perform it until the day of Jesus Christ.", "Philippians 1:6"],
  ["And whatsoever ye do, do it heartily, as to the Lord, and not unto men.", "Colossians 3:23"],
  ["And above all these things put on charity, which is the bond of perfectness.", "Colossians 3:14"],
  ["Rejoice evermore. Pray without ceasing. In every thing give thanks: for this is the will of God in Christ Jesus concerning you.", "1 Thessalonians 5:16-18"],
  ["For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.", "2 Timothy 1:7"],
  ["Let your conversation be without covetousness; and be content with such things as ye have: for he hath said, I will never leave thee, nor forsake thee.", "Hebrews 13:5"],
  ["Jesus Christ the same yesterday, and to day, and for ever.", "Hebrews 13:8"],
  ["If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.", "James 1:5"],
  ["Every good gift and every perfect gift is from above, and cometh down from the Father of lights, with whom is no variableness, neither shadow of turning.", "James 1:17"],
  ["Wherefore, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath.", "James 1:19"],
  ["Casting all your care upon him; for he careth for you.", "1 Peter 5:7"],
  ["We love him, because he first loved us.", "1 John 4:19"],
  ["He that loveth not knoweth not God; for God is love.", "1 John 4:8"],
  ["If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.", "1 John 1:9"],
  ["And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.", "Revelation 21:4"],
  ["In the beginning God created the heaven and the earth.", "Genesis 1:1"],
  ["And God said, Let there be light: and there was light.", "Genesis 1:3"],
  ["And, behold, I am with thee, and will keep thee in all places whither thou goest, and will bring thee again into this land; for I will not leave thee, until I have done that which I have spoken to thee of.", "Genesis 28:15"],
  ["The LORD bless thee, and keep thee: The LORD make his face shine upon thee, and be gracious unto thee: The LORD lift up his countenance upon thee, and give thee peace.", "Numbers 6:24-26"],
  ["Be strong and of a good courage, fear not, nor be afraid of them: for the LORD thy God, he it is that doth go with thee; he will not fail thee, nor forsake thee.", "Deuteronomy 31:6"],
  ["But the LORD said unto Samuel, Look not on his countenance, or on the height of his stature; because I have refused him: for the LORD seeth not as man seeth; for man looketh on the outward appearance, but the LORD looketh on the heart.", "1 Samuel 16:7"],
  ["Then he said unto them, Go your way, eat the fat, and drink the sweet, and send portions unto them for whom nothing is prepared: for this day is holy unto our Lord: neither be ye sorry; for the joy of the LORD is your strength.", "Nehemiah 8:10"],
  ["The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?", "Psalm 27:1"],
  ["For his anger endureth but a moment; in his favour is life: weeping may endure for a night, but joy cometh in the morning.", "Psalm 30:5"],
  ["O taste and see that the LORD is good: blessed is the man that trusteth in him.", "Psalm 34:8"],
  ["Delight thyself also in the LORD; and he shall give thee the desires of thine heart.", "Psalm 37:4"],
  ["Cast thy burden upon the LORD, and he shall sustain thee: he shall never suffer the righteous to be moved.", "Psalm 55:22"],
  ["What time I am afraid, I will trust in thee.", "Psalm 56:3"],
  ["For he shall give his angels charge over thee, to keep thee in all thy ways.", "Psalm 91:11"],
  ["Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.", "Psalm 100:4"],
  ["Bless the LORD, O my soul, and forget not all his benefits.", "Psalm 103:2"],
  ["I will lift up mine eyes unto the hills, from whence cometh my help. My help cometh from the LORD, which made heaven and earth.", "Psalm 121:1-2"],
  ["I will praise thee; for I am fearfully and wonderfully made: marvellous are thy works; and that my soul knoweth right well.", "Psalm 139:14"],
  ["The LORD openeth the eyes of the blind: the LORD raiseth them that are bowed down: the LORD loveth the righteous.", "Psalm 146:8"],
  ["He healeth the broken in heart, and bindeth up their wounds.", "Psalm 147:3"],
  ["Let every thing that hath breath praise the LORD. Praise ye the LORD.", "Psalm 150:6"],
  ["Let the words of my mouth, and the meditation of my heart, be acceptable in thy sight, O LORD, my strength, and my redeemer.", "Psalm 19:14"],
  ["Create in me a clean heart, O God; and renew a right spirit within me.", "Psalm 51:10"],
  ["So teach us to number our days, that we may apply our hearts unto wisdom.", "Psalm 90:12"],
  ["Thou wilt shew me the path of life: in thy presence is fulness of joy; at thy right hand there are pleasures for evermore.", "Psalm 16:11"],
  ["I will instruct thee and teach thee in the way which thou shalt go: I will guide thee with mine eye.", "Psalm 32:8"],
  ["A soft answer turneth away wrath: but grievous words stir up anger.", "Proverbs 15:1"],
  ["Commit thy works unto the LORD, and thy thoughts shall be established.", "Proverbs 16:3"],
  ["Pleasant words are as an honeycomb, sweet to the soul, and health to the bones.", "Proverbs 16:24"],
  ["A man that hath friends must shew himself friendly: and there is a friend that sticketh closer than a brother.", "Proverbs 18:24"],
  ["Train up a child in the way he should go: and when he is old, he will not depart from it.", "Proverbs 22:6"],
  ["Keep thy heart with all diligence; for out of it are the issues of life.", "Proverbs 4:23"],
  ["The fear of the LORD is the beginning of wisdom: and the knowledge of the holy is understanding.", "Proverbs 9:10"],
  ["To every thing there is a season, and a time to every purpose under the heaven.", "Ecclesiastes 3:1"],
  ["Two are better than one; because they have a good reward for their labour.", "Ecclesiastes 4:9"],
  ["Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee.", "Isaiah 26:3"],
  ["Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.", "Isaiah 41:10"],
  ["And I will bring the blind by a way that they knew not; I will lead them in paths that they have not known: I will make darkness light before them, and crooked things straight. These things will I do unto them, and not forsake them.", "Isaiah 42:16"],
  ["When thou passest through the waters, I will be with thee; and through the rivers, they shall not overflow thee: when thou walkest through the fire, thou shalt not be burned; neither shall the flame kindle upon thee.", "Isaiah 43:2"],
  ["Then the eyes of the blind shall be opened, and the ears of the deaf shall be unstopped.", "Isaiah 35:5"],
  ["He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?", "Micah 6:8"],
  ["The LORD thy God in the midst of thee is mighty; he will save, he will rejoice over thee with joy; he will rest in his love, he will joy over thee with singing.", "Zephaniah 3:17"],
  ["For with God nothing shall be impossible.", "Luke 1:37"],
  ["And as ye would that men should do to you, do ye also to them likewise.", "Luke 6:31"],
  ["Blessed are the peacemakers: for they shall be called the children of God.", "Matthew 5:9"],
  ["Blessed are the pure in heart: for they shall see God.", "Matthew 5:8"],
  ["But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.", "Matthew 6:33"],
  ["Teaching them to observe all things whatsoever I have commanded you: and, lo, I am with you alway, even unto the end of the world. Amen.", "Matthew 28:20"]
];

// [word, how to say it, kind of word, meaning, example]
var WORDS = [
  ["serendipity", "sair-en-DIP-ih-tee", "noun", "finding something good or useful by happy chance, without looking for it", "Meeting my best friend at the bus stop was pure serendipity."],
  ["resilient", "rih-ZIL-yent", "adjective", "able to recover quickly after something hard happens", "She is resilient: after every setback she tries again."],
  ["gratitude", "GRAT-ih-tood", "noun", "the feeling of being thankful", "He wrote a note of gratitude to his teacher."],
  ["eloquent", "EL-oh-kwent", "adjective", "speaking or writing in a clear, moving and graceful way", "The pastor gave an eloquent prayer."],
  ["perseverance", "per-seh-VEER-ence", "noun", "keeping on with something even when it is difficult", "Learning Braille takes perseverance, and it is worth it."],
  ["benevolent", "beh-NEV-oh-lent", "adjective", "kind and wanting to do good for others", "The benevolent neighbor shoveled everyone's snow."],
  ["tranquil", "TRANG-kwil", "adjective", "calm, quiet and peaceful", "The lake was tranquil at sunrise."],
  ["candid", "KAN-did", "adjective", "honest and open, saying what you really think", "Thank you for your candid answer."],
  ["diligent", "DIL-ih-jent", "adjective", "careful and hard-working", "A diligent student reviews her notes every day."],
  ["empathy", "EM-pa-thee", "noun", "understanding and sharing the feelings of another person", "His empathy helped his friend feel less alone."],
  ["ephemeral", "ih-FEM-er-al", "adjective", "lasting a very short time", "The rainbow was ephemeral, gone in a minute."],
  ["meticulous", "meh-TIK-yoo-lus", "adjective", "paying very close attention to every detail", "She is meticulous about labeling her spices."],
  ["jubilant", "JOO-bih-lent", "adjective", "full of great joy, especially after a success", "The team was jubilant after the win."],
  ["humble", "HUM-bul", "adjective", "not proud; not thinking of yourself as better than others", "Even after winning, he stayed humble."],
  ["vivid", "VIV-id", "adjective", "very bright, clear or full of life", "Grandpa told vivid stories about the farm."],
  ["ponder", "PON-der", "verb", "to think about something carefully", "Take a moment to ponder today's verse."],
  ["integrity", "in-TEG-rih-tee", "noun", "being honest and doing what is right, even when no one is watching", "A person of integrity keeps their promises."],
  ["cherish", "CHAIR-ish", "verb", "to love and care for something or someone dearly", "I cherish the letters my mother wrote me."],
  ["whimsical", "WIM-zih-kal", "adjective", "playful and fanciful in an unusual, charming way", "The bakery had a whimsical sign shaped like a cupcake."],
  ["abundant", "uh-BUN-dent", "adjective", "more than enough; plentiful", "The garden gave an abundant harvest of tomatoes."],
  ["courage", "KUR-ij", "noun", "the strength to do something that frightens you", "It took courage to sing in front of the church."],
  ["compassion", "kum-PASH-un", "noun", "caring about the suffering of others and wanting to help", "The nurse treated every patient with compassion."],
  ["luminous", "LOO-mih-nus", "adjective", "giving off light; shining", "The luminous moon lit the path."],
  ["persevere", "per-seh-VEER", "verb", "to keep trying in spite of difficulty", "If you persevere, you will finish the race."],
  ["solace", "SOL-is", "noun", "comfort in a time of sadness or trouble", "She found solace in music."],
  ["zeal", "ZEEL", "noun", "great energy and eagerness for something", "He cleaned the kitchen with zeal."],
  ["amiable", "AY-mee-uh-bul", "adjective", "friendly and pleasant", "Our amiable mail carrier always says hello."],
  ["fortitude", "FOR-tih-tood", "noun", "strength of mind to face pain or trouble bravely", "She showed great fortitude during her recovery."],
  ["inquisitive", "in-KWIZ-ih-tiv", "adjective", "curious and eager to learn by asking questions", "Inquisitive children ask why the sky is blue."],
  ["savor", "SAY-vor", "verb", "to enjoy something slowly and fully", "Savor every bite of that pie."],
  ["kindred", "KIN-dred", "adjective", "alike in feelings or interests", "We are kindred spirits who both love old hymns."],
  ["melody", "MEL-oh-dee", "noun", "a tune; a pleasing series of musical notes", "She hummed a sweet melody while she worked."],
  ["nostalgia", "nos-TAL-juh", "noun", "a warm, slightly sad longing for the past", "The old song filled him with nostalgia."],
  ["optimist", "OP-tih-mist", "noun", "a person who expects good things to happen", "As an optimist, she always sees the bright side."],
  ["quaint", "KWAYNT", "adjective", "charming in an old-fashioned way", "They stayed in a quaint cottage by the sea."],
  ["radiant", "RAY-dee-ent", "adjective", "shining brightly; glowing with joy or health", "The bride had a radiant smile."],
  ["steadfast", "STED-fast", "adjective", "firm and loyal; not changing", "He was a steadfast friend through hard times."],
  ["tenacious", "teh-NAY-shus", "adjective", "holding on firmly; not giving up easily", "The tenacious puppy would not let go of the rope."],
  ["unwavering", "un-WAY-ver-ing", "adjective", "steady and not changing or doubting", "She has unwavering faith."],
  ["wholesome", "HOLE-sum", "adjective", "good for your body or mind", "We ate a wholesome breakfast of oatmeal and fruit."],
  ["yearn", "YURN", "verb", "to want something very much", "In winter I yearn for warm summer days."],
  ["zenith", "ZEE-nith", "noun", "the highest point of something", "At noon the sun reaches its zenith."],
  ["altruism", "AL-troo-iz-um", "noun", "caring about others more than yourself; unselfishness", "Giving her coat to a stranger was an act of altruism."],
  ["blissful", "BLISS-ful", "adjective", "full of perfect happiness", "We spent a blissful afternoon at the beach."],
  ["clarity", "KLAIR-ih-tee", "noun", "the quality of being clear and easy to understand", "The teacher explained fractions with great clarity."],
  ["dauntless", "DAWNT-less", "adjective", "brave; not easily frightened", "The dauntless firefighter climbed the ladder."],
  ["exuberant", "ig-ZOO-ber-ent", "adjective", "full of energy, excitement and cheer", "The exuberant kids ran to the playground."],
  ["frugal", "FROO-gul", "adjective", "careful about spending money; not wasteful", "Being frugal helped them save for a new car."],
  ["genuine", "JEN-yoo-in", "adjective", "real and true; sincere", "Her apology was genuine."],
  ["harmony", "HAR-moh-nee", "noun", "a pleasing mix of sounds, or living together peacefully", "The choir sang in perfect harmony."],
  ["illuminate", "ih-LOO-mih-nate", "verb", "to light up, or to make something clear", "A lamp will illuminate the room."],
  ["jovial", "JOH-vee-al", "adjective", "cheerful and friendly", "The jovial baker greeted every customer with a joke."],
  ["kinship", "KIN-ship", "noun", "a feeling of being close, like family", "The neighbors felt a kinship after the storm."],
  ["lullaby", "LULL-uh-by", "noun", "a gentle song sung to help a child fall asleep", "Mom sang a lullaby to the baby."],
  ["magnanimous", "mag-NAN-ih-mus", "adjective", "generous and forgiving, especially toward a rival", "The champion was magnanimous and praised the other team."],
  ["nurture", "NUR-cher", "verb", "to care for and help something grow", "Teachers nurture a love of learning."],
  ["obstacle", "OB-stih-kul", "noun", "something that blocks your way or makes progress hard", "A fallen tree was an obstacle on the trail."],
  ["patience", "PAY-shens", "noun", "being able to wait calmly without getting upset", "Baking bread takes patience."],
  ["quest", "KWEST", "noun", "a long search for something important", "The knights went on a quest for the lost crown."],
  ["reverence", "REV-er-ence", "noun", "deep respect and honor", "They bowed their heads in reverence."],
  ["sincere", "sin-SEER", "adjective", "honest and meaning what you say", "Please accept my sincere thanks."],
  ["thrive", "THRIVE", "verb", "to grow strong and healthy; to do very well", "Plants thrive in sunlight."],
  ["uplift", "up-LIFT", "verb", "to raise up, or to make someone feel more hopeful", "Kind words can uplift a tired heart."],
  ["vigilant", "VIJ-ih-lent", "adjective", "watchful and alert for danger", "The guard dog stayed vigilant all night."],
  ["wisdom", "WIZ-dum", "noun", "good judgment that comes from knowledge and experience", "Grandma's wisdom helped me make the right choice."],
  ["zest", "ZEST", "noun", "great enthusiasm and enjoyment; also the outer peel of a lemon or orange", "He tackled every job with zest."],
  ["affable", "AF-uh-bul", "adjective", "easy to talk to; friendly", "The affable host made everyone feel welcome."],
  ["boisterous", "BOY-ster-us", "adjective", "noisy, lively and full of energy", "The boisterous party could be heard down the street."],
  ["cordial", "KOR-jul", "adjective", "warm and friendly in a polite way", "We received a cordial invitation to dinner."],
  ["dwindle", "DWIN-dul", "verb", "to become smaller little by little", "Our firewood began to dwindle by February."],
  ["epiphany", "ih-PIF-uh-nee", "noun", "a sudden, clear understanding of something", "She had an epiphany about how to solve the puzzle."],
  ["flourish", "FLUR-ish", "verb", "to grow well and be healthy and successful", "The roses flourish in the warm sun."],
  ["gregarious", "greh-GAIR-ee-us", "adjective", "enjoying being with other people; sociable", "Our gregarious cousin talks to everyone at the party."],
  ["hospitable", "hos-PIT-uh-bul", "adjective", "friendly and welcoming to guests", "The hospitable family invited us to stay for supper."],
  ["impeccable", "im-PEK-uh-bul", "adjective", "perfect; without any mistakes", "Her manners are impeccable."],
  ["jubilee", "JOO-bih-lee", "noun", "a special celebration, often of an anniversary", "The town held a jubilee for its hundredth birthday."],
  ["lament", "luh-MENT", "verb", "to express deep sadness or regret", "They lament the loss of the old oak tree."],
  ["mellow", "MEL-oh", "adjective", "soft, gentle and relaxed", "The cello has a mellow sound."],
  ["novice", "NOV-iss", "noun", "a beginner; someone new at something", "As a novice cook, I follow every step of the recipe."],
  ["oasis", "oh-AY-sis", "noun", "a green place with water in a desert; any peaceful place in a busy world", "The library is my quiet oasis."],
  ["plethora", "PLETH-or-uh", "noun", "a very large amount of something; more than enough", "The buffet had a plethora of desserts."],
  ["quintessential", "kwin-teh-SEN-shul", "adjective", "the most perfect example of something", "Apple pie is the quintessential American dessert."],
  ["replenish", "rih-PLEN-ish", "verb", "to fill up again", "Drink water to replenish your body after exercise."],
  ["serene", "seh-REEN", "adjective", "calm, peaceful and untroubled", "The garden felt serene in the early morning."],
  ["tactile", "TAK-tile", "adjective", "having to do with the sense of touch", "Braille is a tactile way to read."],
  ["ubiquitous", "yoo-BIK-wih-tus", "adjective", "found everywhere", "Smartphones are ubiquitous these days."],
  ["venerable", "VEN-er-uh-bul", "adjective", "respected because of age, wisdom or goodness", "The venerable old pastor blessed the couple."],
  ["wanderlust", "WON-der-lust", "noun", "a strong wish to travel and explore the world", "Her wanderlust took her to twelve countries."],
  ["auditory", "AW-dih-tor-ee", "adjective", "having to do with hearing", "Audio games give players a rich auditory world."],
  ["fortuitous", "for-TOO-ih-tus", "adjective", "happening by lucky chance", "Finding the lost ring in the garden was fortuitous."],
  ["indelible", "in-DEL-ih-bul", "adjective", "impossible to remove or forget", "Her kindness left an indelible mark on my heart."],
  ["mirth", "MURTH", "noun", "happy laughter and fun", "The room was full of mirth at the family reunion."],
  ["placid", "PLASS-id", "adjective", "calm and not easily upset", "The placid cow chewed her grass."],
  ["reminisce", "rem-ih-NISS", "verb", "to remember and talk about happy times from the past", "We love to reminisce about our summer trips."],
  ["sagacious", "suh-GAY-shus", "adjective", "wise and showing good judgment", "The sagacious owl in the story gave good advice."],
  ["benevolence", "beh-NEV-oh-lence", "noun", "kindness and the wish to do good", "The town was known for its benevolence to strangers."],
  ["camaraderie", "kom-uh-RAH-der-ee", "noun", "friendship and trust among people who spend time together", "The choir members share a warm camaraderie."],
  ["exquisite", "ek-SKWIZ-it", "adjective", "extremely beautiful and delicate", "The quilt had exquisite stitching."],
  ["fidelity", "fih-DEL-ih-tee", "noun", "faithfulness and loyalty; also how true a recording sounds", "High fidelity speakers make music sound real."],
  ["gumption", "GUMP-shun", "noun", "courage and common sense to get things done", "It took gumption to start her own bakery."],
  ["hearth", "HARTH", "noun", "the floor of a fireplace; a symbol of home", "The family gathered around the hearth."]
];

// [setup, punchline]
var JOKES = [
  ["Why did the scarecrow win an award?", "Because he was outstanding in his field."],
  ["What do you call a bear with no teeth?", "A gummy bear."],
  ["Why don't eggs tell jokes?", "They'd crack each other up."],
  ["What do you call cheese that isn't yours?", "Nacho cheese."],
  ["Why did the math book look so sad?", "Because it had too many problems."],
  ["What did the ocean say to the beach?", "Nothing. It just waved."],
  ["What do you call a snowman in July?", "A puddle."],
  ["What do you call a sleeping dinosaur?", "A dino-snore."],
  ["Why did the cookie go to the doctor?", "Because it felt crummy."],
  ["What has ears but cannot hear?", "A cornfield."],
  ["How do you make a tissue dance?", "You put a little boogie in it."],
  ["Why did the bicycle fall over?", "Because it was two tired."],
  ["What do you call a fish with no eyes?", "A fsh."],
  ["Why are ghosts bad at lying?", "Because you can see right through them."],
  ["What did one wall say to the other wall?", "I'll meet you at the corner."],
  ["Why did the golfer bring two pairs of pants?", "In case he got a hole in one."],
  ["What do you call a pig that does karate?", "A pork chop."],
  ["Why do cows wear bells?", "Because their horns don't work."],
  ["What kind of tree fits in your hand?", "A palm tree."],
  ["Why was the broom late?", "It over-swept."],
  ["What do you call a dog magician?", "A labracadabrador."],
  ["Why did the tomato turn red?", "Because it saw the salad dressing."],
  ["What did the left eye say to the right eye?", "Between you and me, something smells."],
  ["Why don't skeletons fight each other?", "They don't have the guts."],
  ["What do you get when you cross a snowman and a vampire?", "Frostbite."],
  ["Why did the kid bring a ladder to school?", "Because she wanted to go to high school."],
  ["What is an astronaut's favorite part of a computer?", "The space bar."],
  ["Why did the music teacher need a ladder?", "To reach the high notes."],
  ["What do you call a train carrying bubble gum?", "A chew-chew train."],
  ["Why do bees have sticky hair?", "Because they use honeycombs."],
  ["What did the big flower say to the little flower?", "Hi, bud!"],
  ["Why couldn't the pony sing?", "Because she was a little hoarse."],
  ["What kind of music do mummies like?", "Wrap music."],
  ["What do you call a boomerang that won't come back?", "A stick."],
  ["Why did the banana go to the doctor?", "Because it wasn't peeling well."],
  ["How does a penguin build its house?", "Igloos it together."],
  ["What do you call a lazy kangaroo?", "A pouch potato."],
  ["Why was the computer cold?", "It left its Windows open."],
  ["What did the grape do when it got stepped on?", "It let out a little wine."],
  ["What do you call an alligator in a vest?", "An investigator."],
  ["Why did the chicken join a band?", "Because it had the drumsticks."],
  ["What do clouds wear under their shorts?", "Thunderwear."],
  ["Why can't a nose be twelve inches long?", "Because then it would be a foot."],
  ["What did the zero say to the eight?", "Nice belt!"],
  ["How do you organize a space party?", "You planet."],
  ["Why do fish live in salt water?", "Because pepper makes them sneeze."],
  ["What do you call a cow with no legs?", "Ground beef."],
  ["Why was the baby strawberry crying?", "Because her parents were in a jam."],
  ["What do you call a snowman with a six-pack?", "An abdominal snowman."],
  ["Why don't oysters share their pearls?", "Because they're shellfish."],
  ["What did the baby corn say to the mama corn?", "Where's pop corn?"],
  ["Why did the teddy bear say no to dessert?", "Because she was already stuffed."],
  ["What is a vampire's favorite fruit?", "A neck-tarine."],
  ["Why did the student eat his homework?", "Because the teacher said it was a piece of cake."],
  ["What do you call a fake noodle?", "An impasta."],
  ["Why are elevator jokes so good?", "They work on so many levels."],
  ["How do trees get on the internet?", "They log in."],
  ["What do lawyers wear to court?", "Lawsuits."],
  ["Why did the coffee file a police report?", "It got mugged."],
  ["What do you call a belt made of watches?", "A waist of time."],
  ["Why did the orange stop rolling down the hill?", "It ran out of juice."],
  ["What did the janitor say when he jumped out of the closet?", "Supplies!"],
  ["What do you call a duck that gets all A's?", "A wise quacker."],
  ["What's orange and sounds like a parrot?", "A carrot."],
  ["Why did the frog take the bus to work?", "His car got toad."],
  ["How do you catch a squirrel?", "Climb a tree and act like a nut."],
  ["What do you call a dinosaur that is sleeping and snoring?", "A bronto-snorus."],
  ["Why did the gum cross the road?", "Because it was stuck to the chicken's foot."],
  ["What do you get from a pampered cow?", "Spoiled milk."],
  ["Why don't scientists trust atoms?", "Because they make up everything."],
  ["What do you call a cat that loves to bowl?", "An alley cat."],
  ["Why did the moon skip dinner?", "Because it was full."],
  ["What do you call a sad cup of coffee?", "Depresso."],
  ["Why do hummingbirds hum?", "Because they forgot the words."],
  ["How does the ocean say hello?", "It waves."],
  ["What did the pirate say on his eightieth birthday?", "Aye matey!"],
  ["Why did the picture go to jail?", "Because it was framed."],
  ["What kind of shoes do frogs wear?", "Open toad."],
  ["Why can't you trust a staircase?", "It's always up to something."],
  ["Why are rabbits such good listeners?", "Because they are all ears."],
  ["Knock knock. Who's there? Lettuce. Lettuce who?", "Lettuce in, it's cold out here!"],
  ["Knock knock. Who's there? Boo. Boo who?", "Don't cry, it's only a joke!"],
  ["Knock knock. Who's there? Olive. Olive who?", "Olive you, and I miss you!"],
  ["Knock knock. Who's there? Interrupting cow. Interrupting c...", "Moo!"],
  ["Knock knock. Who's there? Atch. Atch who?", "Bless you!"],
  ["Knock knock. Who's there? Orange. Orange who?", "Orange you glad I didn't say banana?"],
  ["What did the drummer name his twin daughters?", "Anna One, Anna Two."],
  ["Why did the piano player keep banging his head on the keys?", "He was playing by ear."],
  ["What is a skeleton's favorite instrument?", "The trom-bone."],
  ["Why did the drum take a nap?", "Because it was beat."],
  ["What do you call a deer with no eyes?", "No idea."],
  ["Why did the cow go to outer space?", "To see the moooon."],
  ["What did the hat say to the scarf?", "You hang around, I'll go on ahead."],
  ["What do you call a bear in the rain?", "A drizzly bear."],
  ["Why was six afraid of seven?", "Because seven, eight, nine."],
  ["What is the best day to go to the beach?", "Sunday, of course."],
  ["Where do pencils go on vacation?", "Pencil-vania."],
  ["What did the stamp say to the envelope?", "Stick with me and we'll go places."],
  ["How do you make an octopus laugh?", "With ten-tickles."],
  ["Why did the kitten do so well in school?", "Because she was the cat's meow."]
];

// ---- The four kinds -------------------------------------------------------------------------
var KINDS = {
  quote: { name: "Quote of the day", short: "Quote", list: QUOTES, key: "1", sound: "chime" },
  verse: { name: "Bible verse of the day", short: "Bible verse", list: VERSES, key: "2", sound: "bell" },
  word: { name: "Word of the day", short: "Word", list: WORDS, key: "3", sound: "page" },
  joke: { name: "Joke of the day", short: "Joke", list: JOKES, key: "4", sound: "drum" }
};
var KIND_IDS = ["quote", "verse", "word", "joke"];

// Days counted from 1 January 1970, using the date where you are.
function dayNumber(date) { date = date || new Date(); return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000); }
function dateFromDay(n) { const d = new Date(n * 86400000); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function dayName(n) { const d = dateFromDay(n); return WEEKDAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }

// Each kind has its own mixed-up order, the same on every device, so everyone
// gets the same quote, verse, word and joke on the same day.
var ORDERS = {};
function orderFor(kind) {
  if (ORDERS[kind]) return ORDERS[kind];
  const n = KINDS[kind].list.length, o = [];
  for (let i = 0; i < n; i++) o.push(i);
  let seed = 0; for (const c of "sona-" + kind) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = n - 1; i > 0; i--) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; const j = seed % (i + 1); const t = o[i]; o[i] = o[j]; o[j] = t; }
  return (ORDERS[kind] = o);
}
// The item for a day number (any whole number, also before today).
function itemFor(kind, day) { const o = orderFor(kind), n = o.length; return o[((day % n) + n) % n]; }

// Text of one item: what is shown, what is spoken and what is copied.
function spell(word) { return word.toUpperCase().split("").join(", "); }
function itemText(kind, i) {
  const e = KINDS[kind].list[i];
  if (!e) return null;
  if (kind === "quote") return { head: "“" + e[0] + "”", foot: "— " + e[1], speech: e[0] + " ... " + e[1] + ".", copy: "“" + e[0] + "” — " + e[1], label: e[1] + ": " + e[0].slice(0, 40) };
  if (kind === "verse") return { head: e[0], foot: e[1] + " (KJV)", speech: e[1].replace(/:/, ", verse ").replace(/-/, " to ") + ". " + e[0], copy: e[0] + " — " + e[1] + " (KJV)", label: e[1] };
  if (kind === "word") {
    const art = /^[aeiou]/.test(e[2]) ? "an " : "a ";
    return { head: e[0], sub: e[1] + " · " + e[2], body: "Meaning: " + e[3] + ".", foot: "Example: " + e[4],
      speech: e[0] + ". " + art + e[2] + ". It means: " + e[3] + ". For example: " + e[4] + " Spelled: " + spell(e[0]) + ".",
      copy: e[0] + " (" + e[2] + "): " + e[3] + ". Example: " + e[4], label: e[0], spell: spell(e[0]) };
  }
  return { head: e[0], punch: e[1], speech: e[0], punchSpeech: e[1], copy: e[0] + " ... " + e[1], label: e[0] };
}
function favId(kind, i) { return kind + ":" + i; }
function parseFav(id) { const m = /^(quote|verse|word|joke):(\d+)$/.exec(id || ""); if (!m || !KINDS[m[1]].list[+m[2]]) return null; return { kind: m[1], index: +m[2] }; }

// ---- What is saved for each person ---------------------------------------------------------------
function newSave() { return { favorites: [], lastDay: 0, streak: 0, bestStreak: 0, daysVisited: 0, jokesHeard: 0, wordsLearned: [] }; }
function fixSave(s) {
  const d = newSave();
  if (!s || typeof s !== "object") return d;
  for (const k in d) if (!(k in s) || typeof s[k] !== typeof d[k] || Array.isArray(d[k]) !== Array.isArray(s[k])) s[k] = d[k];
  s.favorites = s.favorites.filter(f => parseFav(f)).filter((f, i, a) => a.indexOf(f) === i);
  s.wordsLearned = s.wordsLearned.filter(w => typeof w === "number").filter((w, i, a) => a.indexOf(w) === i);
  return s;
}
// Call once when the app opens (and when the day changes). Returns a greeting about the streak.
function visit(s, today) {
  if (s.lastDay === today) return "";
  let note;
  if (s.lastDay === today - 1) { s.streak += 1; note = "You have visited " + s.streak + " days in a row. Wonderful!"; }
  else { s.streak = 1; note = s.daysVisited ? "Welcome back! A new streak starts today." : "Welcome! Come back tomorrow for a new set."; }
  s.lastDay = today; s.daysVisited += 1; if (s.streak > s.bestStreak) s.bestStreak = s.streak;
  return note;
}
function toggleFav(s, kind, i) {
  const id = favId(kind, i), at = s.favorites.indexOf(id);
  if (at >= 0) { s.favorites.splice(at, 1); return false; }
  s.favorites.unshift(id); return true;
}
function isFav(s, kind, i) { return s.favorites.indexOf(favId(kind, i)) >= 0; }
function learnWord(s, i) { if (s.wordsLearned.indexOf(i) < 0) s.wordsLearned.push(i); }
function statsLines(s) {
  return ["You have visited on " + s.daysVisited + (s.daysVisited === 1 ? " day." : " days."),
    "Streak: " + s.streak + (s.streak === 1 ? " day" : " days") + " in a row. Best: " + s.bestStreak + ".",
    "Words learned: " + s.wordsLearned.length + " of " + WORDS.length + ".",
    "Jokes heard: " + s.jokesHeard + ".",
    "Favorites saved: " + s.favorites.length + ".",
    "In the app: " + QUOTES.length + " quotes, " + VERSES.length + " Bible verses, " + WORDS.length + " words and " + JOKES.length + " jokes."];
}
// Everything for one day, read in one go.
function allTodayText(day) {
  const parts = [];
  for (const k of KIND_IDS) {
    const t = itemText(k, itemFor(k, day));
    parts.push(KINDS[k].name + ". " + (k === "joke" ? t.speech + " ... " + t.punchSpeech : t.speech));
  }
  return parts.join(" ... ");
}

var HELP_TEXT = "Sona Daily Wisdom, version " + VERSION + ". Copyright (C) 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later.\n\n" +
  "Every day brings a new quote, Bible verse, word with its meaning, and joke. Everyone gets the same set on the same day, so you can share them with family and friends. Everything is inside the app, so it works without the internet.\n\n" +
  "On the home page, choose one of the four, or Hear all of today. On each card you can read it aloud again, go to the next or previous one, jump back to today, pick one at random, save it to your favorites, or copy it to share.\n\n" +
  "Jokes keep the punchline hidden until you ask for it. Words can be spelled out letter by letter.\n\n" +
  "Keys on the home page: 1 quote, 2 Bible verse, 3 word, 4 joke, A hear all of today, V favorites.\n" +
  "Keys on a card: R read again, Right arrow or N next, Left arrow or P previous, T today, Z random, F favorite, C copy, S spell the word, Space or Enter show the punchline, Escape go back.\n" +
  "Anywhere: F1 help, F2 voice on or off, F3 sound effects on or off, F4 music on or off.\n\n" +
  "The app speaks with its own voice. If you use a screen reader, you can turn the app voice off in Settings, or turn off reading buttons as you move. Settings also has voice speed, large text and high contrast.\n\n" +
  "Bible verses are from the King James Version. Word meanings were written for this app. Quotes are short sayings by the people named.";
