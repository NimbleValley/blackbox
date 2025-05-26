const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const PORT = 3197;

let recordingProcess = null;

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Default route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

// Start server on all interfaces (so it's reachable from Wi-Fi clients)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://192.168.1.240:${PORT}`);
});

// Start recording MJPEG stream with ffmpeg
app.get('/start', (req, res) => {
  if (recordingProcess) {
    return res.send('Already recording');
  }

  const outputPath = path.join(__dirname, `public/video-dump/recording-${Date.now()}.mp4`);
  recordingProcess = spawn('ffmpeg', [
    '-f', 'mjpeg',
    '-i', 'http://localhost:8080/?action=stream',
    '-vcodec', 'libx264',     // use H.264 encoder
    '-preset', 'ultrafast',   // minimal CPU usage
    '-pix_fmt', 'yuv420p',    // ensures broad compatibility
    outputPath,
  ]);

  console.log(`Recording started: ${outputPath}`);
  recordingProcess.stderr.on('data', (data) => console.log(data.toString()));
  res.send('Recording started');
});

// Stop recording
app.get('/stop', (req, res) => {
  if (recordingProcess) {
    recordingProcess.kill('SIGINT');
    recordingProcess = null;
    console.log('Recording stopped');


    var data = {}
    data.recordings = []
    fs.readdir(path.join(__dirname, "public/video-dump/"), (err, files) => {
      files.forEach(file => {
        data.recordings.push(file);
        console.log(files)
      });
      fs.writeFile(path.join(__dirname, "public/recordings.json"), JSON.stringify(data), function (err) {
        if (err) throw err;
        console.log('complete');
      }
      );
    });

    res.send('Recording stopped');
  } else {
    res.send('Not recording');
  }
});

// Delete specific video
app.delete('/delete-video/:filename', (req, res) => {
  const file = path.basename(req.params.filename); // sanitize input
  const filePath = path.join(path.join(__dirname, `public/video-dump/`), file);

  fs.unlink(filePath, (err) => {
    if (err) {
      console.error(`Failed to delete ${file}:`, err);
      var data = {}
      data.recordings = []
      fs.readdir(path.join(__dirname, "public/video-dump/"), (err, files) => {
        files.forEach(file => {
          data.recordings.push(file);
          console.log(files)
        });
        fs.writeFile(path.join(__dirname, "public/recordings.json"), JSON.stringify(data), function (err) {
          if (err) throw err;
          console.log('complete');
        }
        );
      });
      return res.status(500).send('Error deleting file.');
    }
    console.log(`Deleted ${file}`);
    var data = {}
    data.recordings = []
    fs.readdir(path.join(__dirname, "public/video-dump/"), (err, files) => {
      files.forEach(file => {
        data.recordings.push(file);
        console.log(files)
      });
      fs.writeFile(path.join(__dirname, "public/recordings.json"), JSON.stringify(data), function (err) {
        if (err) throw err;
        console.log('complete');
      }
      );
    });
    res.sendStatus(200);
  });
});