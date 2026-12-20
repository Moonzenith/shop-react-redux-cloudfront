import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import axios from 'axios';

type CSVFileImportProps = {
  url: string;
  title: string;
};

export default function CSVFileImport({ url, title }: CSVFileImportProps) {
  const [file, setFile] = React.useState<File>();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setFile(file);
    }
  };

  const removeFile = () => {
    setFile(undefined);
  };

  const uploadFile = async () => {
    if (!file) return;

    const token = localStorage.getItem('authorization_token');

    if (!token) {
      console.error('Authorization token not found in localStorage');
      alert('Authorization token not found. Please log in again.');
      return;
    }

    try {
      const { data: signedUrl } = await axios.get<string>(url, {
        params: { name: file.name },
        headers: { Authorization: `Basic ${token}` },
        responseType: 'text',
      });

      await axios.put(signedUrl, file, {
        headers: { 'Content-Type': 'text/csv' },
      });
      setFile(undefined);
      alert('File uploaded successfully.');
    } catch (error) {
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;

      if (status === 401) {
        alert('Authentication required.');
      } else if (status === 403) {
        alert('Access denied. Check your credentials.');
      } else {
        alert('Upload failed. Please try again.');
      }
    }
  };
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {!file ? (
        <input type="file" onChange={onFileChange} />
      ) : (
        <div>
          <button onClick={removeFile}>Remove file</button>
          <button onClick={uploadFile}>Upload file</button>
        </div>
      )}
    </Box>
  );
}
