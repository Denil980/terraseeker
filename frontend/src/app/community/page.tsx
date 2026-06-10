'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import SideNav from '../../components/SideNav';
import MobileBottomNav from '../../components/MobileBottomNav';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';

interface Post {
  id: string;
  userId: string;
  content: string;
  imageUrl: string | null;
  likesCount: number;
  createdAt: string;
  profile: {
    username: string;
    avatarUrl: string;
  };
  placeId?: string | null;
  place?: {
    name: string;
    city: string;
    country: string;
  } | null;
}

export default function Community() {
  const { activeUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [taggedPlaceId, setTaggedPlaceId] = useState('');
  const [loading, setLoading] = useState(true);

  // Comments and follow states
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, any[]>>({});
  const [newCommentText, setNewCommentText] = useState<Record<string, string>>({});
  const [activeReplyId, setActiveReplyId] = useState<Record<string, string | null>>({});
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  } as const;

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  } as const;

  // Fetch community feed from backend
  const fetchFeed = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/community/feed');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.warn('API error fallback. Serving mock feed:', err instanceof Error ? err.message : String(err));
      // Fallback
      setPosts([
        {
          id: 'd1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
          userId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
          content: 'Golden Hour at Kinkaku-ji. The reflection on the pond was absolutely mesmerizing today! A must-visit when exploring Kyoto.',
          imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
          placeId: 'kyoto',
          place: {
            name: 'Kinkaku-ji (Golden Pavilion)',
            city: 'Kyoto',
            country: 'Japan',
          },
          likesCount: 148,
          createdAt: new Date('2026-06-07T14:23:00Z').toISOString(),
          profile: {
            username: 'explorer_denil',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
          },
        },
        {
          id: 'd2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
          userId: 'user-alice-uuid',
          content: 'Hiked up to Base Las Torres in Torres del Paine. Wind was crazy but the emerald lagoon under the three granite towers is something I will never forget!',
          imageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
          placeId: 'patagonia',
          place: {
            name: 'Base Las Torres',
            city: 'Torres del Paine',
            country: 'Chile',
          },
          likesCount: 322,
          createdAt: new Date('2026-06-05T09:15:00Z').toISOString(),
          profile: {
            username: 'alpine_alice',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
          },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  // Fetch comments and follow states when posts load
  useEffect(() => {
    if (posts.length === 0) return;

    // Load comments mapping
    posts.forEach(async (post) => {
      try {
        const res = await fetch(`http://localhost:3001/api/social/comments/${post.id}`);
        if (res.ok) {
          const data = await res.json();
          setCommentsMap(prev => ({ ...prev, [post.id]: data }));
          setCommentCounts(prev => ({ ...prev, [post.id]: data.length }));
        }
      } catch (e) {
        console.error('Failed to load comments:', e);
      }
    });

    // Load follow statuses
    if (!activeUser || !activeUser.id) return;
    const loadFollowStates = async () => {
      const distinctUsers = Array.from(new Set(posts.map(p => p.userId).filter(uid => uid !== activeUser.id)));
      const states: Record<string, boolean> = {};
      await Promise.all(
        distinctUsers.map(async (uid) => {
          try {
            const res = await fetch(`http://localhost:3001/api/social/stats/${uid}`);
            if (res.ok) {
              const data = await res.json();
              states[uid] = data.isFollowing;
            }
          } catch (e) {
            console.error(e);
          }
        })
      );
      setFollowingMap(states);
    };
    loadFollowStates();
  }, [posts, activeUser]);

  const handlePostSubmit = async () => {
    if (!newPostText.trim()) return;

    try {
      const res = await fetch('http://localhost:3001/api/community/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': activeUser.id,
        },
        body: JSON.stringify({
          content: newPostText,
          imageUrl: newPostImage || null,
          placeId: taggedPlaceId || null,
        })
      });

      if (res.ok) {
        const post = await res.json();
        setPosts(prev => [post, ...prev]);
        setNewPostText('');
        setNewPostImage('');
        setTaggedPlaceId('');
      }
    } catch {
      // Offline fallback
      const mockPost: Post = {
        id: Math.random().toString(),
        userId: activeUser.id,
        content: newPostText,
        imageUrl: newPostImage || null,
        placeId: taggedPlaceId || null,
        likesCount: 0,
        createdAt: new Date().toISOString(),
        profile: {
          username: activeUser.username,
          avatarUrl: activeUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        }
      };
      // Mock tagging lookup details
      if (taggedPlaceId) {
        const names: Record<string, string> = {
          'kyoto': 'Kinkaku-ji (Golden Pavilion)',
          'patagonia': 'Base Las Torres',
          'matterhorn': 'Matterhorn Peak',
          'serengeti': 'Serengeti Savanna',
        };
        const cities: Record<string, string> = {
          'kyoto': 'Kyoto',
          'patagonia': 'Torres del Paine',
          'matterhorn': 'Zermatt',
          'serengeti': 'Serengeti',
        };
        const countries: Record<string, string> = {
          'kyoto': 'Japan',
          'patagonia': 'Chile',
          'matterhorn': 'Switzerland',
          'serengeti': 'Tanzania',
        };
        mockPost.place = {
          name: names[taggedPlaceId] || taggedPlaceId,
          city: cities[taggedPlaceId] || '',
          country: countries[taggedPlaceId] || '',
        };
      }
      setPosts(prev => [mockPost, ...prev]);
      setNewPostText('');
      setNewPostImage('');
      setTaggedPlaceId('');
    }
  };

  const handleLike = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3001/api/social/like/${id}`, {
        method: 'POST',
        headers: {
          'x-user-id': activeUser.id,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev =>
          prev.map(post =>
            post.id === id ? { ...post, likesCount: data.likesCount } : post
          )
        );
      }
    } catch (err) {
      console.error('Like toggle error:', err);
      // Fallback
      setPosts(prev =>
        prev.map(post =>
          post.id === id ? { ...post, likesCount: post.likesCount + 1 } : post
        )
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPostImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFollowToggle = async (targetUserId: string) => {
    const isCurrentlyFollowing = followingMap[targetUserId];
    const url = `http://localhost:3001/api/social/${isCurrentlyFollowing ? 'unfollow' : 'follow'}/${targetUserId}`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'x-user-id': activeUser.id,
        },
      });
      if (res.ok) {
        setFollowingMap(prev => ({ ...prev, [targetUserId]: !isCurrentlyFollowing }));
        window.dispatchEvent(new CustomEvent('follow-change'));
      }
    } catch (e) {
      console.error('Follow toggle error:', e);
    }
  };

  const handlePostComment = async (postId: string, parentId: string | null) => {
    const text = parentId ? replyText[parentId] : newCommentText[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch('http://localhost:3001/api/social/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': activeUser.id,
        },
        body: JSON.stringify({
          postId,
          content: text,
          parentId,
        }),
      });

      if (res.ok) {
        const newComment = await res.json();
        setCommentsMap(prev => {
          const list = prev[postId] || [];
          return { ...prev, [postId]: [...list, newComment] };
        });
        setCommentCounts(prev => ({ ...prev, [postId]: (prev[postId] || 0) + 1 }));

        if (parentId) {
          setReplyText(prev => ({ ...prev, [parentId]: '' }));
          setActiveReplyId(prev => ({ ...prev, [postId]: null }));
        } else {
          setNewCommentText(prev => ({ ...prev, [postId]: '' }));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    try {
      const res = await fetch(`http://localhost:3001/api/social/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': activeUser.id,
        },
      });

      if (res.ok) {
        setCommentsMap(prev => {
          const list = prev[postId] || [];
          return { ...prev, [postId]: list.filter(c => c.id !== commentId) };
        });
        setCommentCounts(prev => ({ ...prev, [postId]: Math.max(0, (prev[postId] || 0) - 1) }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const renderCommentsForPost = (postId: string) => {
    const allComments = commentsMap[postId] || [];
    const rootComments = allComments.filter(c => c.parentId === null);
    const getReplies = (parentId: string) => allComments.filter(c => c.parentId === parentId);

    return (
      <div className="bg-surface-container-lowest border-t border-outline-variant/15 p-5 space-y-4">
        <h4 className="text-xs font-bold text-primary">Comments ({allComments.length})</h4>

        <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1 no-scrollbar flex flex-col">
          {rootComments.map((comment) => (
            <div key={comment.id} className="space-y-2.5">
              {/* Root Comment card */}
              <div className="p-3 bg-white rounded-2xl border border-outline-variant/10 text-xs flex gap-3 shadow-sm">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant/20 bg-surface-container shrink-0">
                  <img
                    src={comment.profile?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                    alt={comment.profile?.username}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-primary">@{comment.profile?.username}</span>
                    <span className="text-[9px] text-on-surface-variant font-medium">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-on-surface leading-relaxed text-[11px]">{comment.content}</p>
                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={() => setActiveReplyId(prev => ({ ...prev, [postId]: comment.id }))}
                      className="text-[9px] font-bold text-primary hover:underline cursor-pointer"
                    >
                      Reply
                    </button>
                    {comment.userId === activeUser.id && (
                      <button
                        onClick={() => handleDeleteComment(postId, comment.id)}
                        className="text-[9px] font-bold text-error hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Replies list */}
              {getReplies(comment.id).map((reply) => (
                <div key={reply.id} className="ml-9 p-3 bg-surface-container-low rounded-2xl border border-outline-variant/10 text-xs flex gap-3 shadow-inner">
                  <div className="w-7 h-7 rounded-full overflow-hidden border border-outline-variant/20 bg-surface-container shrink-0">
                    <img
                      src={reply.profile?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={reply.profile?.username}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-primary">@{reply.profile?.username}</span>
                      <span className="text-[9px] text-on-surface-variant font-medium">
                        {new Date(reply.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-on-surface leading-relaxed text-[11px]">{reply.content}</p>
                    <div className="flex gap-3 pt-1">
                      {reply.userId === activeUser.id && (
                        <button
                          onClick={() => handleDeleteComment(postId, reply.id)}
                          className="text-[9px] font-bold text-error hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Reply Input */}
              {activeReplyId[postId] === comment.id && (
                <div className="ml-9 flex gap-2">
                  <input
                    type="text"
                    placeholder="Write a reply..."
                    className="flex-1 bg-white border border-outline-variant rounded-xl px-3 py-2 text-[11px] focus:outline-none focus:ring-1 focus:ring-primary outline-none"
                    value={replyText[comment.id] || ''}
                    onChange={(e) => {
                      const txt = e.target.value;
                      setReplyText(prev => ({ ...prev, [comment.id]: txt }));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handlePostComment(postId, comment.id);
                    }}
                  />
                  <button
                    onClick={() => handlePostComment(postId, comment.id)}
                    className="px-4 py-2 bg-primary text-white text-[10px] font-bold rounded-xl cursor-pointer"
                  >
                    Send
                  </button>
                  <button
                    onClick={() => setActiveReplyId(prev => ({ ...prev, [postId]: null }))}
                    className="text-[10px] font-bold text-on-surface-variant hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Root input */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add a comment..."
            className="flex-1 bg-white border border-outline-variant rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary outline-none"
            value={newCommentText[postId] || ''}
            onChange={(e) => {
              const txt = e.target.value;
              setNewCommentText(prev => ({ ...prev, [postId]: txt }));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handlePostComment(postId, null);
            }}
          />
          <button
            onClick={() => handlePostComment(postId, null)}
            className="px-5 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:scale-102 active:scale-95 transition-transform cursor-pointer"
          >
            Post
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-x-hidden pb-16 md:pb-0">
      <Navbar />
      <SideNav activeSegment="community" />

      <div className="flex-1 md:pl-72 pt-20">
        <main className="px-6 md:px-12 py-10 space-y-10 max-w-4xl mx-auto">
          
          {/* Header block */}
          <motion.section
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-primary">Explorer Community</h1>
            <p className="text-xs text-on-surface-variant mt-1">Live updates, photographs, and journals from global nomads.</p>
          </motion.section>

          {/* Social Editor */}
          <motion.section 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white p-5 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4"
          >
            <textarea
              className="w-full bg-surface-container-low border border-outline-variant rounded-2xl p-4 text-xs focus:outline-none focus:ring-1 focus:ring-primary outline-none text-on-surface"
              placeholder={`What did you discover today, ${activeUser.fullName?.split(' ')[0] || activeUser.username}?`}
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              rows={3}
            />
            
            {/* Image Preview */}
            {newPostImage && (
              <div className="relative w-full max-w-[200px] h-32 rounded-2xl border border-outline-variant/30 overflow-hidden shadow-inner group">
                <img src={newPostImage} alt="Upload preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setNewPostImage('')}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </div>
            )}

            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex flex-wrap gap-2 items-center w-full md:w-auto">
                {/* File Uploader button */}
                <label className="flex items-center gap-1.5 px-4 py-2 bg-surface-container border border-outline-variant hover:bg-surface-container-high rounded-xl text-xs font-semibold text-primary cursor-pointer transition-colors shadow-sm shrink-0">
                  <span className="material-symbols-outlined text-[16px]">image</span>
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {/* Preset Selector dropdown / triggers */}
                <div className="flex gap-1.5 items-center">
                  <span className="text-[10px] text-on-surface-variant font-semibold">Presets:</span>
                  {[
                    { name: 'Kyoto', url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=400&q=80' },
                    { name: 'Patagonia', url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80' },
                    { name: 'Alps', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80' },
                  ].map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setNewPostImage(preset.url)}
                      className="px-2 py-1 bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/30 rounded-lg text-[10px] font-bold text-on-surface-variant hover:text-primary transition-all cursor-pointer"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 items-center w-full md:w-auto justify-end">
                <div className="relative shrink-0 w-full md:w-48">
                  <select
                    value={taggedPlaceId}
                    onChange={(e) => setTaggedPlaceId(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-2 text-[11px] focus:outline-none focus:ring-1 focus:ring-primary outline-none appearance-none cursor-pointer text-on-surface-variant font-semibold"
                  >
                    <option value="">Tag location...</option>
                    <option value="kyoto">Golden Pavilion, Kyoto</option>
                    <option value="patagonia">Base Las Torres, Patagonia</option>
                    <option value="matterhorn">Matterhorn Peak, Switzerland</option>
                    <option value="serengeti">Serengeti Savanna, Tanzania</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none text-outline">
                    arrow_drop_down
                  </span>
                </div>
                <button
                  onClick={handlePostSubmit}
                  className="px-6 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:scale-102 active:scale-95 transition-transform shrink-0 w-full md:w-auto cursor-pointer"
                >
                  Share Log
                </button>
              </div>
            </div>
          </motion.section>

          {/* Live Community Feed */}
          <section className="space-y-6">
            <h2 className="font-display text-lg font-bold text-primary">Active Journals</h2>

            {loading ? (
              <p className="text-xs text-on-surface-variant animate-pulse">Syncing feed logs...</p>
            ) : posts.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No posts recorded in the timeline yet.</p>
            ) : (
              <motion.div 
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="space-y-6"
              >
                <AnimatePresence initial={false}>
                  {posts.map((post) => (
                    <motion.div 
                      key={post.id} 
                      variants={fadeInUp}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4 }}
                      whileHover={{ y: -3, transition: { duration: 0.2 } }}
                      className="bg-white rounded-3xl border border-outline-variant/20 shadow-sm overflow-hidden flex flex-col"
                    >
                      {/* User info header */}
                      <div className="p-5 flex items-center justify-between border-b border-outline-variant/10">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full border border-outline-variant/30 overflow-hidden bg-surface-container shrink-0">
                            <img
                              className="w-full h-full object-cover"
                              alt={post.profile?.username}
                              src={post.profile?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-xs font-bold text-primary">@{post.profile?.username}</h4>
                              {post.userId !== activeUser.id && (
                                <button
                                  onClick={() => handleFollowToggle(post.userId)}
                                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                                    followingMap[post.userId]
                                      ? 'bg-surface-container border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
                                      : 'bg-primary/5 border-primary/20 text-primary hover:bg-primary/10'
                                  }`}
                                >
                                  {followingMap[post.userId] ? 'Following' : 'Follow'}
                                </button>
                              )}
                            </div>
                            <p className="text-[9px] text-on-surface-variant uppercase">Nomad Explorer</p>
                          </div>
                        </div>

                        {post.place && (
                          <Link
                            href={`/map?select=${post.placeId || ''}`}
                            className="flex items-center gap-1 px-3 py-1.5 bg-secondary-container/10 border border-secondary/20 hover:bg-secondary-container/25 rounded-full text-[10px] text-secondary font-bold transition-all hover:scale-102 cursor-pointer shrink-0 shadow-sm"
                          >
                            <span className="material-symbols-outlined text-[12px] font-bold">location_on</span>
                            <span>{post.place.name}</span>
                          </Link>
                        )}
                      </div>

                      {/* Post content */}
                      <div className="p-5 space-y-4">
                        <p className="text-xs text-on-surface leading-relaxed">{post.content}</p>
                        {post.imageUrl && (
                          <div className="rounded-2xl overflow-hidden max-h-[400px]">
                            <img
                              className="w-full h-full object-cover"
                              alt="Discovery Attachment"
                              src={post.imageUrl}
                            />
                          </div>
                        )}
                      </div>

                      {/* Like & comments actions bar */}
                      <div className="px-5 py-3.5 bg-surface-container-low border-t border-outline-variant/10 flex justify-between items-center">
                        <button
                          onClick={() => handleLike(post.id)}
                          className="flex items-center gap-1.5 text-xs text-primary font-bold cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                        >
                          <span className="material-symbols-outlined text-sm text-error" style={{ fontVariationSettings: "'FILL' 1" }}>
                            favorite
                          </span>
                          <span>{post.likesCount} Likes</span>
                        </button>

                        <button
                          onClick={() => setExpandedPostId(expandedPostId === post.id ? null : post.id)}
                          className="flex items-center gap-1.5 text-xs text-primary font-bold cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                        >
                          <span className="material-symbols-outlined text-sm text-primary">
                            chat_bubble
                          </span>
                          <span>{commentCounts[post.id] || 0} Comments</span>
                        </button>
                      </div>

                      {/* Comments Tree */}
                      {expandedPostId === post.id && renderCommentsForPost(post.id)}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

        </main>
        <Footer />
      </div>
      <MobileBottomNav activeSegment="community" />
    </div>
  );
}
