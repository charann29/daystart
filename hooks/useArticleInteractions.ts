import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

interface ArticleInteraction {
    liked: boolean;
    bookmarked: boolean;
    saved_offline: boolean;
}

export function useArticleInteractions(articleId: number) {
    const [interaction, setInteraction] = useState<ArticleInteraction>({
        liked: false,
        bookmarked: false,
        saved_offline: false,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInteraction();
    }, [articleId]);

    const fetchInteraction = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('user_interactions')
                .select('liked, bookmarked, saved_offline')
                .eq('user_id', user.id)
                .eq('article_id', articleId)
                .single();

            if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
                console.error('Error fetching interaction:', error);
                return;
            }

            if (data) {
                setInteraction(data);
            }
        } catch (error) {
            console.error('Error in fetchInteraction:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleLike = async () => {
        try {
            console.log('=== TOGGLE LIKE START ===');
            const { data: { user } } = await supabase.auth.getUser();
            console.log('User:', user?.id);

            if (!user) {
                console.log('No user found - cannot toggle like');
                alert('Please log in to like articles');
                return;
            }

            const newLiked = !interaction.liked;
            console.log('Current interaction state:', interaction);
            console.log('Toggling like for article', articleId, 'from', interaction.liked, 'to', newLiked);

            const upsertData = {
                user_id: user.id,
                article_id: articleId,
                liked: newLiked,
                bookmarked: interaction.bookmarked,
                saved_offline: interaction.saved_offline,
                updated_at: new Date().toISOString(),
            };
            console.log('Upserting data:', upsertData);

            const { data, error } = await supabase
                .from('user_interactions')
                .upsert(upsertData, {
                    onConflict: 'user_id,article_id'
                })
                .select();

            console.log('Upsert response - data:', data, 'error:', error);

            if (error) {
                console.error('Like toggle error:', error);

                if (error.message.includes('relation') && error.message.includes('does not exist')) {
                    alert('Database table missing! Please run user_interactions_schema.sql in Supabase Dashboard.');
                } else {
                    alert(`Like error: ${error.message}`);
                }
                throw error;
            }

            console.log('Like toggled successfully to:', newLiked);
            setInteraction(prev => ({ ...prev, liked: newLiked }));
            console.log('=== TOGGLE LIKE END ===');
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    };

    const toggleBookmark = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                console.log('No user found - cannot toggle bookmark');
                return;
            }

            const newBookmarked = !interaction.bookmarked;
            console.log('Toggling bookmark for article', articleId, 'to', newBookmarked);

            const { error } = await supabase
                .from('user_interactions')
                .upsert({
                    user_id: user.id,
                    article_id: articleId,
                    liked: interaction.liked,
                    bookmarked: newBookmarked,
                    saved_offline: interaction.saved_offline,
                    updated_at: new Date().toISOString(),
                }, {
                    onConflict: 'user_id,article_id'
                });

            if (error) {
                console.error('Bookmark toggle error:', error);

                // Check if table doesn't exist
                if (error.message.includes('relation') && error.message.includes('does not exist')) {
                    alert('Database table missing! Please run user_interactions_schema.sql in Supabase Dashboard.');
                } else {
                    alert(`Bookmark error: ${error.message}`);
                }
                throw error;
            }

            console.log('Bookmark toggled successfully to:', newBookmarked);
            setInteraction(prev => ({ ...prev, bookmarked: newBookmarked }));
        } catch (error) {
            console.error('Error toggling bookmark:', error);
        }
    };

    const toggleSaveOffline = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const newSaved = !interaction.saved_offline;

            const { error } = await supabase
                .from('user_interactions')
                .upsert({
                    user_id: user.id,
                    article_id: articleId,
                    liked: interaction.liked,
                    bookmarked: interaction.bookmarked,
                    saved_offline: newSaved,
                    updated_at: new Date().toISOString(),
                }, {
                    onConflict: 'user_id,article_id'
                });

            if (error) throw error;

            setInteraction(prev => ({ ...prev, saved_offline: newSaved }));
        } catch (error) {
            console.error('Error toggling save offline:', error);
        }
    };

    return {
        ...interaction,
        loading,
        toggleLike,
        toggleBookmark,
        toggleSaveOffline,
    };
}
