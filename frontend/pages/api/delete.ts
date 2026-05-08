import { del } from '@vercel/blob';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { blobUrl } = req.body;

  if (!blobUrl || typeof blobUrl !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid blobUrl' });
  }

  try {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      return res.status(500).json({ error: 'Missing Vercel token in environment variables' });
    }

    // Delete the blob using Vercel Blob SDK
    await del(blobUrl);

    return res.status(200).json({ message: 'Blob deleted successfully' });
  } catch (error: unknown) {
    // Check if error is an instance of Error to safely access message property
    if (error instanceof Error) {
      console.error('Error deleting blob:', error.message, error.stack);  // Log the error message and stack trace
      return res.status(500).json({ error: error.message });
    } else {
      console.error('Unknown error deleting blob:', error);  // Log if error is not an instance of Error
      return res.status(500).json({ error: 'An unknown error occurred' });
    }
  }
}
