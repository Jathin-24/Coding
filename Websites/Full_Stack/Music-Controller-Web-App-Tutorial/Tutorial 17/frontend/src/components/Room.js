// import React, { Component } from "react";
// import { Grid, Button, Typography } from "@material-ui/core";
// import CreateRoomPage from "./CreateRoomPage";
// import MusicPlayer from "./MusicPlayer";

// export default class Room extends Component {
//   constructor(props) {
//     super(props);
//     this.state = {
//       votesToSkip: 2,
//       guestCanPause: false,
//       isHost: false,
//       showSettings: false,
//       spotifyAuthenticated: false,
//       song: {},
//     };
//     this.roomCode = this.props.match.params.roomCode;
//     this.leaveButtonPressed = this.leaveButtonPressed.bind(this);
//     this.updateShowSettings = this.updateShowSettings.bind(this);
//     this.renderSettingsButton = this.renderSettingsButton.bind(this);
//     this.renderSettings = this.renderSettings.bind(this);
//     this.getRoomDetails = this.getRoomDetails.bind(this);
//     this.authenticateSpotify = this.authenticateSpotify.bind(this);
//     this.getCurrentSong = this.getCurrentSong.bind(this);
//     this.getRoomDetails();
//   }

//   componentDidMount() {
//     this.interval = setInterval(this.getCurrentSong, 1000);
//   }

//   componentWillUnmount() {
//     clearInterval(this.interval);
//   }

//   getRoomDetails() {
//     return fetch("/api/get-room" + "?code=" + this.roomCode)
//       .then((response) => {
//         if (!response.ok) {
//           this.props.leaveRoomCallback();
//           this.props.history.push("/");
//         }
//         return response.json();
//       })
//       .then((data) => {
//         this.setState({
//           votesToSkip: data.votes_to_skip,
//           guestCanPause: data.guest_can_pause,
//           isHost: data.is_host,
//         });
//         if (this.state.isHost) {
//           this.authenticateSpotify();
//         }
//       });
//   }

//   authenticateSpotify() {
//     fetch("/spotify/is-authenticated")
//       .then((response) => response.json())
//       .then((data) => {
//         this.setState({ spotifyAuthenticated: data.status });
//         console.log(data.status);
//         if (!data.status) {
//           fetch("/spotify/get-auth-url")
//             .then((response) => response.json())
//             .then((data) => {
//               window.location.replace(data.url);
//             });
//         }
//       });
//   }

//   getCurrentSong() {
//     fetch("/spotify/current-song")
//       .then((response) => {
//         if (!response.ok) {
//           return {};
//         } else {
//           return response.json();
//         }
//       })
//       .then((data) => {
//         this.setState({ song: data });
//         console.log(data);
//       });
//   }

//   leaveButtonPressed() {
//     const requestOptions = {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//     };
//     fetch("/api/leave-room", requestOptions).then((_response) => {
//       this.props.leaveRoomCallback();
//       this.props.history.push("/");
//     });
//   }

//   updateShowSettings(value) {
//     this.setState({
//       showSettings: value,
//     });
//   }

//   renderSettings() {
//     return (
//       <Grid container spacing={1}>
//         <Grid item xs={12} align="center">
//           <CreateRoomPage
//             update={true}
//             votesToSkip={this.state.votesToSkip}
//             guestCanPause={this.state.guestCanPause}
//             roomCode={this.roomCode}
//             updateCallback={this.getRoomDetails}
//           />
//         </Grid>
//         <Grid item xs={12} align="center">
//           <Button
//             variant="contained"
//             color="secondary"
//             onClick={() => this.updateShowSettings(false)}
//           >
//             Close
//           </Button>
//         </Grid>
//       </Grid>
//     );
//   }

//   renderSettingsButton() {
//     return (
//       <Grid item xs={12} align="center">
//         <Button
//           variant="contained"
//           color="primary"
//           onClick={() => this.updateShowSettings(true)}
//         >
//           Settings
//         </Button>
//       </Grid>
//     );
//   }

//   render() {
//     if (this.state.showSettings) {
//       return this.renderSettings();
//     }
//     return (
//       <Grid container spacing={1}>
//         <Grid item xs={12} align="center">
//           <Typography variant="h4" component="h4">
//             Code: {this.roomCode}
//           </Typography>
//         </Grid>
//         <MusicPlayer {...this.state.song} />
//         {this.state.isHost ? this.renderSettingsButton() : null}
//         <Grid item xs={12} align="center">
//           <Button
//             variant="contained"
//             color="secondary"
//             onClick={this.leaveButtonPressed}
//           >
//             Leave Room
//           </Button>
//         </Grid>
//       </Grid>
//     );
//   }
// }


import React, { useState, useEffect } from "react";
import { Grid, Button, Typography } from "@mui/material";
import CreateRoomPage from "./CreateRoomPage";
import MusicPlayer from "./MusicPlayer";
import { useNavigate, useParams } from "react-router-dom";

const Room = ({ leaveRoomCallback }) => {
  const [votesToSkip, setVotesToSkip] = useState(2);
  const [guestCanPause, setGuestCanPause] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [spotifyAuthenticated, setSpotifyAuthenticated] = useState(false);
  const [song, setSong] = useState({});
  const { roomCode } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(getCurrentSong, 1000);
    return () => clearInterval(interval);
  }, []);

  const getRoomDetails = async () => {
    const response = await fetch(`/api/get-room?code=${roomCode}`);
    if (!response.ok) {
      leaveRoomCallback();
      navigate("/");
    } else {
      const data = await response.json();
      setVotesToSkip(data.votes_to_skip);
      setGuestCanPause(data.guest_can_pause);
      setIsHost(data.is_host);
      if (data.is_host) authenticateSpotify();
    }
  };

  const authenticateSpotify = async () => {
    const response = await fetch("/spotify/is-authenticated");
    const data = await response.json();
    setSpotifyAuthenticated(data.status);
    if (!data.status) {
      const authUrlResponse = await fetch("/spotify/get-auth-url");
      const authUrlData = await authUrlResponse.json();
      window.location.replace(authUrlData.url);
    }
  };

  const getCurrentSong = async () => {
    const response = await fetch("/spotify/current-song");
    if (response.ok) {
      const data = await response.json();
      setSong(data);
    }
  };

  const leaveRoomPressed = () => {
    const requestOptions = { method: "POST", headers: { "Content-Type": "application/json" } };
    fetch("/api/leave-room", requestOptions).then(() => {
      leaveRoomCallback();
      navigate("/");
    });
  };

  const renderSettings = () => (
    <Grid container spacing={1}>
      <Grid item xs={12} align="center">
        <CreateRoomPage
          update={true}
          votesToSkip={votesToSkip}
          guestCanPause={guestCanPause}
          roomCode={roomCode}
          updateCallback={getRoomDetails}
        />
      </Grid>
      <Grid item xs={12} align="center">
        <Button variant="contained" color="secondary" onClick={() => setShowSettings(false)}>
          Close
        </Button>
      </Grid>
    </Grid>
  );

  const renderSettingsButton = () => (
    <Grid item xs={12} align="center">
      <Button variant="contained" color="primary" onClick={() => setShowSettings(true)}>
        Settings
      </Button>
    </Grid>
  );

  if (showSettings) return renderSettings();

  return (
    <Grid container spacing={1}>
      <Grid item xs={12} align="center">
        <Typography variant="h4">Code: {roomCode}</Typography>
      </Grid>
      <MusicPlayer {...song} />
      {isHost && renderSettingsButton()}
      <Grid item xs={12} align="center">
        <Button variant="contained" color="secondary" onClick={leaveRoomPressed}>
          Leave Room
        </Button>
      </Grid>
    </Grid>
  );
};

export default Room;
