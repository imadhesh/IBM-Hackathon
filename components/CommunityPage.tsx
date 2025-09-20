import React, { useState, useRef } from 'react';
import type { User, CommunityPost, PostComment } from '../types';
import { UserIcon } from './icons/UserIcon';
import { SendIcon } from './icons/SendIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { FileIcon } from './icons/FileIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface CommunityPageProps {
  user: User;
  posts: CommunityPost[];
  onCreatePost: (post: Omit<CommunityPost, 'id' | 'timestamp' | 'comments'>) => void;
  onAddComment: (postId: string, comment: Omit<PostComment, 'id' | 'timestamp'>) => void;
}

const CommunityPage: React.FC<CommunityPageProps> = ({ user, posts, onCreatePost, onAddComment }) => {
  const [newPostContent, setNewPostContent] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [newComment, setNewComment] = useState<{ [postId: string]: string }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<'all' | 'mine'>('all');

  const filteredPosts = posts.filter(post => {
    if (filter === 'mine') {
      return post.authorEmail === user.email;
    }
    return true; // for 'all'
  });

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    let attachedFile: CommunityPost['attachment'] = undefined;

    if (attachment) {
      const reader = new FileReader();
      const filePromise = new Promise<{ name: string; type: string; data: string }>((resolve) => {
        reader.onloadend = () => {
          resolve({
            name: attachment.name,
            type: attachment.type,
            data: reader.result as string,
          });
        };
        reader.readAsDataURL(attachment);
      });
      attachedFile = await filePromise;
    }

    onCreatePost({
      authorEmail: user.email,
      authorName: user.name,
      authorProfilePictureUrl: user.profilePictureUrl,
      content: newPostContent,
      attachment: attachedFile,
    });

    setNewPostContent('');
    setAttachment(null);
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCommentSubmit = (postId: string) => {
    const commentContent = newComment[postId];
    if (!commentContent || !commentContent.trim()) return;

    onAddComment(postId, {
      authorEmail: user.email,
      authorName: user.name,
      authorProfilePictureUrl: user.profilePictureUrl,
      content: commentContent,
    });
    
    setNewComment(prev => ({ ...prev, [postId]: '' }));
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffSeconds = Math.round((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return `${diffSeconds}s ago`;
    const diffMinutes = Math.round(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.round(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <div className="container mx-auto p-4 md:p-6 h-full">
        <div className="max-w-3xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Community Hub</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Connect with other learners, ask questions, and share resources.</p>
          </div>

          {/* New Post Form */}
          <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md border border-slate-200 dark:border-gray-700 mb-8">
            <form onSubmit={handlePostSubmit}>
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={`What's on your mind, ${user.name}?`}
                className="w-full p-2 bg-transparent border border-slate-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none placeholder-slate-400 dark:placeholder-slate-400"
                rows={3}
              />
              {attachment && (
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-gray-800 p-2 rounded-md">
                  <FileIcon className="w-4 h-4" />
                  <span>{attachment.name}</span>
                  <button type="button" onClick={() => setAttachment(null)} className="ml-auto text-red-500 font-bold">X</button>
                </div>
              )}
              <div className="flex justify-between items-center mt-2">
                <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors" title="Attach file">
                    <input type="file" ref={fileInputRef} onChange={e => setAttachment(e.target.files?.[0] || null)} className="hidden" />
                    <PaperclipIcon className="w-5 h-5" />
                </button>
                <button type="submit" className="py-2 px-5 font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-md transition-colors">
                  Post
                </button>
              </div>
            </form>
          </div>

           {/* Filter Tabs */}
          <div className="flex flex-wrap border-b border-slate-200 dark:border-gray-700 mb-6">
            <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 text-sm font-semibold transition-colors ${filter === 'all' ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
            >
                All Posts
            </button>
            <button
                onClick={() => setFilter('mine')}
                className={`px-4 py-2 text-sm font-semibold transition-colors ${filter === 'mine' ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
            >
                My Posts
            </button>
          </div>


          {/* Posts Feed */}
          <div className="space-y-6">
            {filteredPosts.length > 0 ? filteredPosts.map(post => (
              <div key={post.id} className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md border border-slate-200 dark:border-gray-700">
                {/* Post Header */}
                <div className="flex items-center gap-3 mb-3">
                  {post.authorProfilePictureUrl ? (
                    <img src={post.authorProfilePictureUrl} alt={post.authorName} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center">
                      <UserIcon className="w-6 h-6 text-purple-500 dark:text-purple-400" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{post.authorName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{formatTimestamp(post.timestamp)}</p>
                  </div>
                </div>
                {/* Post Content */}
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{post.content}</p>
                {/* Attachment */}
                {post.attachment && (
                    <div className="mt-4">
                        <a href={post.attachment.data} download={post.attachment.name} className="inline-flex items-center gap-2 text-sm font-medium text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/50 hover:bg-purple-200 dark:hover:bg-purple-900 p-2 rounded-md transition-colors">
                            <DownloadIcon className="w-4 h-4" />
                            <span>Download {post.attachment.name}</span>
                        </a>
                    </div>
                )}
                
                {/* Comments Section */}
                <div className="mt-4 border-t border-slate-200 dark:border-gray-700 pt-3 space-y-3">
                    {post.comments.map(comment => (
                        <div key={comment.id} className="flex items-start gap-2">
                             {comment.authorProfilePictureUrl ? (
                                <img src={comment.authorProfilePictureUrl} alt={comment.authorName} className="w-8 h-8 rounded-full object-cover" />
                            ) : (
                                <div className="w-8 h-8 bg-slate-100 dark:bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                                <UserIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                                </div>
                            )}
                            <div className="bg-slate-100 dark:bg-gray-800/50 rounded-lg p-2 flex-grow">
                                <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">{comment.authorName}</p>
                                <p className="text-sm text-slate-600 dark:text-slate-300">{comment.content}</p>
                            </div>
                        </div>
                    ))}
                    {/* New Comment Form */}
                    <div className="flex items-center gap-2 pt-2">
                        {user.profilePictureUrl ? (
                            <img src={user.profilePictureUrl} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                            <div className="w-8 h-8 bg-slate-100 dark:bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                                <UserIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                            </div>
                        )}
                        <input
                            type="text"
                            value={newComment[post.id] || ''}
                            onChange={e => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={e => e.key === 'Enter' && handleCommentSubmit(post.id)}
                            placeholder="Write a comment..."
                            className="w-full text-sm px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-slate-400 dark:placeholder-slate-400"
                        />
                         <button onClick={() => handleCommentSubmit(post.id)} className="p-2 text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                            <SendIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>

              </div>
            )) : (
                <div className="text-center py-16 text-slate-500 dark:text-slate-400">
                    <p>No posts to display.</p>
                    {filter === 'mine' && <p>You haven't created any posts yet.</p>}
                </div>
            )}
          </div>
        </div>
    </div>
  );
};

export default CommunityPage;