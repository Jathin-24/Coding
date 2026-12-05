// import React, { Component } from "react";
// import RoomJoinPage from "./RoomJoinPage";
// import CreateRoomPage from "./CreateRoomPage";
// import Room from "./Room";
// import { Grid, Button, ButtonGroup, Typography } from "@material-ui/core";
// import {
//   BrowserRouter as Router,
//   Switch,
//   Route,
//   Link,
//   Redirect,
// } from "react-router-dom";
// import Info from "./Info";

// export default class HomePage extends Component {
//   constructor(props) {
//     super(props);
//     this.state = {
//       roomCode: null,
//     };
//     this.clearRoomCode = this.clearRoomCode.bind(this);
//   }

//   async componentDidMount() {
//     fetch("/api/user-in-room")
//       .then((response) => response.json())
//       .then((data) => {
//         this.setState({
//           roomCode: data.code,
//         });
//       });
//   }

//   renderHomePage() {
//     return (
//       <Grid container spacing={3}>
//         <Grid item xs={12} align="center">
//           <Typography variant="h3" compact="h3">
//             House Party
//           </Typography>
//         </Grid>
//         <Grid item xs={12} align="center">
//           <ButtonGroup disableElevation variant="contained" color="primary">
//             <Button color="primary" to="/join" component={Link}>
//               Join a Room
//             </Button>
//             <Button color="default" to="/info" component={Link}>
//               Info
//             </Button>
//             <Button color="secondary" to="/create" component={Link}>
//               Create a Room
//             </Button>
//           </ButtonGroup>
//         </Grid>
//       </Grid>
//     );
//   }

//   clearRoomCode() {
//     this.setState({
//       roomCode: null,
//     });
//   }

//   render() {
//     return (
//       <Router>
//         <Switch>
//           <Route
//             exact
//             path="/"
//             render={() => {
//               return this.state.roomCode ? (
//                 <Redirect to={`/room/${this.state.roomCode}`} />
//               ) : (
//                 this.renderHomePage()
//               );
//             }}
//           />
//           <Route path="/join" component={RoomJoinPage} />
//           <Route path="/info" component={Info} />
//           <Route path="/create" component={CreateRoomPage} />
//           <Route
//             path="/room/:roomCode"
//             render={(props) => {
//               return <Room {...props} leaveRoomCallback={this.clearRoomCode} />;
//             }}
//           />
//         </Switch>
//       </Router>
//     );
//   }
// }


import React, { useState, useEffect } from "react";
import { Grid, Button, ButtonGroup, Typography } from "@mui/material";
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from "react-router-dom";
import RoomJoinPage from "./RoomJoinPage";
import CreateRoomPage from "./CreateRoomPage";
import Info from "./Info";
import Room from "./Room";

const HomePage = () => {
  const [roomCode, setRoomCode] = useState(null);

  useEffect(() => {
    fetch("/api/user-in-room")
      .then((response) => response.json())
      .then((data) => setRoomCode(data.code));
  }, []);

  const renderHomePage = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} align="center">
        <Typography variant="h3">House Party</Typography>
      </Grid>
      <Grid item xs={12} align="center">
        <ButtonGroup disableElevation variant="contained" color="primary">
          <Button to="/join" component={Link}>
            Join a Room
          </Button>
          <Button to="/info" component={Link}>
            Info
          </Button>
          <Button to="/create" component={Link}>
            Create a Room
          </Button>
        </ButtonGroup>
      </Grid>
    </Grid>
  );

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={roomCode ? <Navigate to={`/room/${roomCode}`} /> : renderHomePage()}
        />
        <Route path="/join" element={<RoomJoinPage />} />
        <Route path="/info" element={<Info />} />
        <Route path="/create" element={<CreateRoomPage />} />
        <Route path="/room/:roomCode" element={<Room />} />
      </Routes>
    </Router>
  );
};

export default HomePage;
