// import React, { Component } from "react";
// import {
//   Grid,
//   Typography,
//   Card,
//   IconButton,
//   LinearProgress,
// } from "@material-ui/core";
// import PlayArrowIcon from "@material-ui/icons/PlayArrow";
// import PauseIcon from "@material-ui/icons/Pause";
// import SkipNextIcon from "@material-ui/icons/SkipNext";

// export default class MusicPlayer extends Component {
//   constructor(props) {
//     super(props);
//   }

//   skipSong() {
//     const requestOptions = {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//     };
//     fetch("/spotify/skip", requestOptions);
//   }

//   pauseSong() {
//     const requestOptions = {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//     };
//     fetch("/spotify/pause", requestOptions);
//   }

//   playSong() {
//     const requestOptions = {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//     };
//     fetch("/spotify/play", requestOptions);
//   }

//   render() {
//     const songProgress = (this.props.time / this.props.duration) * 100;

//     return (
//       <Card>
//         <Grid container alignItems="center">
//           <Grid item align="center" xs={4}>
//             <img src={this.props.image_url} height="100%" width="100%" />
//           </Grid>
//           <Grid item align="center" xs={8}>
//             <Typography component="h5" variant="h5">
//               {this.props.title}
//             </Typography>
//             <Typography color="textSecondary" variant="subtitle1">
//               {this.props.artist}
//             </Typography>
//             <div>
//               <IconButton
//                 onClick={() => {
//                   this.props.is_playing ? this.pauseSong() : this.playSong();
//                 }}
//               >
//                 {this.props.is_playing ? <PauseIcon /> : <PlayArrowIcon />}
//               </IconButton>
//               <IconButton onClick={() => this.skipSong()}>
//                 {this.props.votes} / {this.props.votes_required}
//                 <SkipNextIcon />
//               </IconButton>
//             </div>
//           </Grid>
//         </Grid>
//         <LinearProgress variant="determinate" value={songProgress} />
//       </Card>
//     );
//   }
// }


import React from "react";
import { Grid, Typography, Card, IconButton, LinearProgress } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import SkipNextIcon from "@mui/icons-material/SkipNext";

const MusicPlayer = ({
  is_playing,
  image_url,
  title,
  artist,
  votes,
  votes_required,
  time,
  duration,
}) => {
  const songProgress = (time / duration) * 100;

  const skipSong = () => {
    fetch("/spotify/skip", { method: "POST", headers: { "Content-Type": "application/json" } });
  };

  const pauseSong = () => {
    fetch("/spotify/pause", { method: "PUT", headers: { "Content-Type": "application/json" } });
  };

  const playSong = () => {
    fetch("/spotify/play", { method: "PUT", headers: { "Content-Type": "application/json" } });
  };

  return (
    <Card>
      <Grid container alignItems="center">
        <Grid item xs={4} align="center">
          <img src={image_url} alt="song" height="100%" width="100%" />
        </Grid>
        <Grid item xs={8} align="center">
          <Typography component="h5" variant="h5">
            {title}
          </Typography>
          <Typography color="textSecondary" variant="subtitle1">
            {artist}
          </Typography>
          <div>
            <IconButton onClick={() => (is_playing ? pauseSong() : playSong())}>
              {is_playing ? <PauseIcon /> : <PlayArrowIcon />}
            </IconButton>
            <IconButton onClick={skipSong}>
              {votes} / {votes_required}
              <SkipNextIcon />
            </IconButton>
          </div>
        </Grid>
      </Grid>
      <LinearProgress variant="determinate" value={songProgress} />
    </Card>
  );
};

export default MusicPlayer;
