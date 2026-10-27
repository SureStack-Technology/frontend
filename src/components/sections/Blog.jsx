import React, { useState, useEffect } from 'react';
import { client } from "../../sanity.js";
import { createImageUrlBuilder } from '@sanity/image-url';
import dayjs from 'dayjs';
import useLanguageStore from '../../stores/useLanguageStore';

const builder = createImageUrlBuilder(client);
function urlFor(source) {
  return builder.image(source)
}

// Card Template
const BlogPostCard = ({ post }) => (
  <article className="panel flex h-full flex-col overflow-hidden transition-colors hover:border-cyan-500/60 dark:hover:border-cyan-400/60">
    {post.mainImage && (
      <img
        src={urlFor(post.mainImage).width(800).height(450).auto('format').url()}
        alt={post.title || ''}
        loading="lazy"
        className="h-48 w-full bg-slate-100 object-cover dark:bg-slate-800"
      />
    )}
    <div className="flex flex-1 flex-col p-6">
        <p className="mb-2 font-subheading font-semibold text-cyan-700 dark:text-cyan-400">
          {dayjs(post.modified).format('MMM D, YYYY')}
        </p>
        <h3 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">{post.title}</h3>
        <p className="mb-4 text-slate-600 dark:text-slate-300">{post.excerpt}</p>
        {post.externalLink && (
          <a
            href={post.externalLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto font-subheading font-semibold text-cyan-700 transition-colors hover:text-cyan-800 dark:text-cyan-400 dark:hover:text-cyan-300"
          >
            Read More →
          </a>
        )}
    </div>
  </article>
);

// const POSTS_QUERY = `*[_type == "post"]|order(publishedAt asc)`;
const POSTS_QUERY = `*[_type == "post"]|order(publishedAt desc)`;
const options = { next: { revalidate: 30 } };

const Blog = () => {

    const { t } = useLanguageStore();
    const [postData, setPost] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        let cancelled = false;

        client
            .fetch(POSTS_QUERY, {}, options)
            .then((data) => {
                if (!cancelled) setPost(data || []);
            })
            .catch((error) => {
                console.error(error);
                if (!cancelled) setHasError(true);
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const hasPosts = postData.length > 0;

    return (
        <section id="blog" className="py-20">
            <div className="glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10">
                <div className="mb-16 text-center">
                    <h2 className="mb-4 text-3xl font-heading text-slate-900 sm:text-4xl dark:text-white">{t('blog.heading')}</h2>
                    <p className="text-xl font-subheading text-slate-600 dark:text-slate-300">{t('blog.sub')}</p>
                </div>

                {isLoading ? (
                    <p className="text-center text-slate-600 dark:text-slate-300">Loading posts…</p>
                ) : hasError ? (
                    <p className="text-center text-slate-600 dark:text-slate-300">
                        Posts are temporarily unavailable. Please try again later.
                    </p>
                ) : hasPosts ? (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {postData.map((post, index) => (
                            <BlogPostCard key={post._id || index} post={post} />
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-slate-600 dark:text-slate-300">No posts published yet.</p>
                )}
            </div>
        </section>
    );
};

export default Blog;
