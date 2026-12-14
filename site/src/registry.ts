// Single source of truth for tool copy. `scripts/gen-html.ts` turns this into static HTML shells,
// and the React pages read the same data. Keep this file free of imports and of TS-only syntax
// that Node cannot strip, so the generator can load it directly.

export interface Faq {
  question: string;
  answer: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface ToolMeta {
  slug: string;
  name: string;
  title: string;
  description: string;
  tagline: string;
  badge?: 'Popular' | 'New';
  steps: Step[];
  faqs: Faq[];
  related: string[];
}

export const BASE = '/tools/video/';
export const ORIGIN = 'https://oriz.in';

export const TOOLS: ToolMeta[] = [
  {
    slug: 'compress',
    name: 'Compress video',
    title: 'Compress Video Online Free, No Upload',
    description:
      'Make a video file smaller right in your browser. Pick a quality level or a target size in MB. Nothing is uploaded.',
    tagline: 'Shrink a video by quality level or to a target size in MB.',
    badge: 'Popular',
    steps: [
      { title: 'Add your video', text: 'Drop a video file on the box or pick one from your device.' },
      { title: 'Choose the size', text: 'Pick a quality preset, or type the size in MB that you need.' },
      { title: 'Compress and save', text: 'Press Compress, wait for the bar to finish, then download the MP4.' },
    ],
    faqs: [
      {
        question: 'Is my video uploaded to a server?',
        answer: 'No. The video is processed by ffmpeg running inside your browser. The file never leaves your device.',
      },
      {
        question: 'How do I get a video under a size limit such as 25 MB?',
        answer:
          'Choose the target size option and type the limit. The tool works out a bitrate from the video length. Very short limits on long videos will lower the quality a lot.',
      },
      {
        question: 'Why is compressing slow?',
        answer:
          'Your browser does the work on your own processor, with no server farm. Long or high resolution videos can take several minutes. Lowering the height makes it faster.',
      },
      {
        question: 'Which format is the result?',
        answer: 'The result is an MP4 with H.264 video and AAC audio. It plays on almost every phone, TV and browser.',
      },
      {
        question: 'Is there a file size limit?',
        answer:
          'There is no limit from us. Your browser memory is the limit. Files above about 1 GB may fail on devices with little memory.',
      },
    ],
    related: ['trim', 'convert', 'to-gif', 'extract-audio', 'screen-recorder'],
  },
  {
    slug: 'trim',
    name: 'Trim video',
    title: 'Trim and Cut Video Online Free',
    description: 'Cut the start and end off a video in your browser. Fast mode keeps quality. Nothing is uploaded.',
    tagline: 'Cut a clip out of a video by start and end time.',
    steps: [
      { title: 'Add your video', text: 'Drop a video file on the box. A preview appears.' },
      {
        title: 'Set start and end',
        text: 'Type the times, for example 0:15 and 1:02.5. You can also use the buttons to copy the current play time.',
      },
      { title: 'Trim and save', text: 'Press Trim, then download the clip.' },
    ],
    faqs: [
      {
        question: 'What is the difference between fast and exact mode?',
        answer:
          'Fast mode copies the video without re-encoding. It is quick and loses no quality, but cuts snap to the nearest key frame, so the start can be off by a second or two. Exact mode re-encodes and cuts at the time you typed.',
      },
      {
        question: 'Which time formats can I type?',
        answer:
          'Seconds (90), minutes and seconds (1:30) or hours (1:02:03). You can add a decimal part, such as 1:30.5.',
      },
      {
        question: 'Is my video uploaded?',
        answer: 'No. The cut is made by ffmpeg in your browser. The file stays on your device.',
      },
      {
        question: 'Can I cut out the middle of a video?',
        answer: 'Not in one step. Trim the first part, trim the second part, then join them with a video editor.',
      },
    ],
    related: ['compress', 'convert', 'to-gif', 'extract-audio', 'screen-recorder'],
  },
  {
    slug: 'convert',
    name: 'Convert video',
    title: 'Convert Video to MP4, WebM, MKV, MOV, AVI',
    description: 'Change a video to MP4, WebM, MKV, MOV or AVI in your browser. Free, private, no upload.',
    tagline: 'Change a video file to MP4, WebM, MKV, MOV or AVI.',
    steps: [
      { title: 'Add your video', text: 'Drop any common video file on the box.' },
      { title: 'Pick a format', text: 'Choose MP4, WebM, MKV, MOV or AVI from the list.' },
      { title: 'Convert and save', text: 'Press Convert, wait for the bar, then download the new file.' },
    ],
    faqs: [
      {
        question: 'Which format should I choose?',
        answer:
          'MP4 works almost everywhere. WebM is good for websites. MKV holds many tracks. MOV suits Apple tools. AVI is old and only for older players.',
      },
      {
        question: 'Does converting lower the quality?',
        answer: 'Each re-encode loses a little quality. The tool uses a high quality setting to keep the loss small.',
      },
      {
        question: 'Why is WebM slow?',
        answer: 'The WebM encoder (VP9) is heavy and runs on your processor. Use MP4 if you are in a hurry.',
      },
      {
        question: 'Is my video uploaded?',
        answer: 'No. Conversion runs in your browser with ffmpeg. The file never leaves your device.',
      },
    ],
    related: ['compress', 'trim', 'to-gif', 'extract-audio', 'screen-recorder'],
  },
  {
    slug: 'to-gif',
    name: 'Video to GIF',
    title: 'Video to GIF Converter Online Free',
    description: 'Turn a part of a video into an animated GIF in your browser. Set start, length, size and speed.',
    tagline: 'Make an animated GIF from a clip of a video.',
    badge: 'Popular',
    steps: [
      { title: 'Add your video', text: 'Drop a video file on the box.' },
      {
        title: 'Choose the clip',
        text: 'Set the start time, the length in seconds, the width and the frames per second.',
      },
      { title: 'Make the GIF', text: 'Press Make GIF, then download the file.' },
    ],
    faqs: [
      {
        question: 'How can I make the GIF smaller?',
        answer: 'Lower the width, lower the frames per second, or shorten the clip. Width has the biggest effect.',
      },
      {
        question: 'Why is there a limit of 30 seconds?',
        answer:
          'GIF files grow very fast. A clip longer than 30 seconds is usually many megabytes and may run out of memory in the browser.',
      },
      {
        question: 'Does the GIF have sound?',
        answer: 'No. The GIF format cannot carry sound. Use Extract audio if you need the sound.',
      },
      {
        question: 'Is my video uploaded?',
        answer: 'No. The GIF is made by ffmpeg in your browser. The file stays on your device.',
      },
    ],
    related: ['trim', 'compress', 'convert', 'extract-audio', 'screen-recorder'],
  },
  {
    slug: 'extract-audio',
    name: 'Extract audio',
    title: 'Extract Audio From Video Online (MP3, M4A, WAV)',
    description: 'Pull the sound out of a video as MP3, M4A, OGG, WAV or FLAC in your browser. Nothing is uploaded.',
    tagline: 'Save the sound of a video as an audio file.',
    steps: [
      { title: 'Add your video', text: 'Drop a video file on the box.' },
      { title: 'Pick a format', text: 'Choose MP3, M4A, OGG, WAV or FLAC. For lossy formats, pick a bitrate.' },
      { title: 'Extract and save', text: 'Press Extract, then download the audio file.' },
    ],
    faqs: [
      {
        question: 'Which audio format is best?',
        answer:
          'MP3 plays everywhere. M4A (AAC) gives better sound at the same size. WAV and FLAC are lossless, but WAV files are large.',
      },
      {
        question: 'What bitrate should I use?',
        answer: '128 kbps is fine for speech. 192 kbps is good for music. 320 kbps is the highest quality for MP3.',
      },
      {
        question: 'What if the video has no sound?',
        answer: 'The tool will show an error because there is no audio track to extract.',
      },
      {
        question: 'Is my video uploaded?',
        answer: 'No. The audio is extracted in your browser. The file stays on your device.',
      },
    ],
    related: ['convert', 'trim', 'compress', 'to-gif', 'screen-recorder'],
  },
  {
    slug: 'screen-recorder',
    name: 'Screen recorder',
    title: 'Free Online Screen Recorder, No Install',
    description:
      'Record your screen, a window or a tab in your browser. Add system audio. The file stays on your device.',
    tagline: 'Record your screen, a window or a browser tab.',
    badge: 'New',
    steps: [
      {
        title: 'Choose options',
        text: 'Pick the frame rate and decide if you want to record sound from the screen or tab.',
      },
      {
        title: 'Start recording',
        text: 'Press Start, then choose what to share in the browser box. Press Stop when you are done.',
      },
      { title: 'Save the file', text: 'Preview the recording and download it as a WebM or MP4 file.' },
    ],
    faqs: [
      {
        question: 'Is the recording uploaded?',
        answer: 'No. The browser records to memory on your device. Nothing is sent to us or anyone else.',
      },
      {
        question: 'Can I record my voice too?',
        answer:
          'This version records screen and tab sound only. To add your voice, use the Voice recorder in Audio tools and join the two in an editor.',
      },
      {
        question: 'Why is the file WebM?',
        answer:
          'Most browsers record to WebM. Chrome and Edge may offer MP4. If you need MP4, use Convert video on the WebM file.',
      },
      {
        question: 'Does it work on my phone?',
        answer:
          'Most phone browsers do not allow screen capture from a web page. It works in current desktop Chrome, Edge and Firefox.',
      },
      {
        question: 'Why is there no sound?',
        answer:
          'Browsers only share sound when you pick a browser tab, or on Windows and ChromeOS a whole screen, and tick the share audio box in the picker.',
      },
    ],
    related: ['convert', 'trim', 'compress', 'to-gif', 'extract-audio'],
  },
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find(t => t.slug === slug);
}

export function toolPath(slug: string): string {
  return `${BASE}${slug}/`;
}
