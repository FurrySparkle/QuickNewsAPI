'use client';

import { useState, useEffect } from 'react';
import { Button, Container, Title, Text, Card, Anchor, Stack, Center, Alert } from '@mantine/core';

interface Article {
  title: string;
  description: string;
  url: string;
}

export default function HomePage() {
  const [headlines, setHeadlines] = useState<Article[]>([]);
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [categoryIndex, setCategoryIndex] = useState(0);

  const categories = ['', 'business', 'entertainment', 'general', 'health', 'science', 'sports', 'technology'];

  const getSeenHeadlines = (): string[] => {
    const seen = localStorage.getItem('seen_headlines');
    return seen ? JSON.parse(seen) : [];
  };

  const markAsSeen = (url: string) => {
    const seen = getSeenHeadlines();
    if (!seen.includes(url)) {
      seen.push(url);
      localStorage.setItem('seen_headlines', JSON.stringify(seen));
    }
  };

  const fetchHeadlines = async (nextPage = 1, nextCategoryIdx = 0) => {
    setLoading(true);
    setError(null);
    try {
      const category = categories[nextCategoryIdx];
      const res = await fetch(`/api/headlines?page=${nextPage}${category ? `&category=${category}` : ''}`);
      const data = await res.json();
      
      if (data.error) throw new Error(data.error);
      
      const newArticles = data.articles || [];
      
      if (newArticles.length === 0) {
        // If this category/page is empty, try the next category
        if (nextCategoryIdx < categories.length - 1) {
          return fetchHeadlines(1, nextCategoryIdx + 1);
        } else {
          throw new Error("Truly no more headlines available anywhere!");
        }
      }

      const seenUrls = getSeenHeadlines();
      const unseen = newArticles.filter((h: Article) => !seenUrls.includes(h.url));

      if (unseen.length === 0) {
        // If all headlines on this page were seen, try the next page
        if (nextPage < 5) { // Limit to 5 pages per category to avoid infinite loops
          setPage(nextPage + 1);
          return fetchHeadlines(nextPage + 1, nextCategoryIdx);
        } else if (nextCategoryIdx < categories.length - 1) {
          // If we exhausted pages in this category, move to next category
          setPage(1);
          setCategoryIndex(nextCategoryIdx + 1);
          return fetchHeadlines(1, nextCategoryIdx + 1);
        } else {
          throw new Error("You've seen every single headline we could find! Check back later.");
        }
      }

      setHeadlines(prev => [...prev, ...newArticles]);
      setPage(nextPage);
      setCategoryIndex(nextCategoryIdx);
      showRandomHeadline([...headlines, ...newArticles]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const showRandomHeadline = (articles: Article[]) => {
    const seenUrls = getSeenHeadlines();
    const unseen = articles.filter(h => !seenUrls.includes(h.url));

    if (unseen.length === 0) {
      // If we ran out of unseen articles in our local state, fetch more!
      fetchHeadlines(page + 1, categoryIndex);
      return;
    }

    const randomArticle = unseen[Math.floor(Math.random() * unseen.length)];
    setCurrentArticle(randomArticle);
    markAsSeen(randomArticle.url);
  };

  const handleFetchClick = () => {
    if (headlines.length === 0) {
      fetchHeadlines(1, 0);
    } else {
      showRandomHeadline(headlines);
    }
  };

  return (
    <Container size="sm" py="xl">
      <Stack align="center" gap="lg">
        <Title order={1} c="blue">QuickNews</Title>
        <Text size="lg" ta="center">Get a random top headline you haven't seen before.</Text>
        
        <Button 
          size="lg" 
          onClick={handleFetchClick} 
          loading={loading}
        >
          {currentArticle ? 'Show me another random headline!' : 'Show me a random headline!'}
        </Button>

        {error && (
          <Alert color="red" title="Error">
            {error}
          </Alert>
        )}

        {currentArticle && (
          <Card shadow="sm" padding="lg" radius="md" withBorder w="100%">
            <Stack gap="xs">
              <Title order={3}>{currentArticle.title}</Title>
              <Text size="sm" c="dimmed">
                {currentArticle.description || 'No description available.'}
              </Text>
              <Anchor href={currentArticle.url} target="_blank" fw={500}>
                Read full article &rarr;
              </Anchor>
            </Stack>
          </Card>
        )}
      </Stack>
    </Container>
  );
}

