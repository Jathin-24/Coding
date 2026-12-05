// import React, { useState, useEffect } from "react";
// import { Grid, Button, Typography, IconButton } from "@material-ui/core";
// import NavigateBeforeIcon from "@material-ui/icons/NavigateBefore";
// import NavigateNextIcon from "@material-ui/icons/NavigateNext";
// import { Link } from "react-router-dom";

// const pages = {
//   JOIN: "pages.join",
//   CREATE: "pages.create",
// };

// export default function Info(props) {
//   const [page, setPage] = useState(pages.JOIN);

//   function joinInfo() {
//     return "Join page";
//   }

//   function createInfo() {
//     return "Create page";
//   }

//   useEffect(() => {
//     console.log("ran");
//     return () => console.log("cleanup");
//   });

//   return (
//     <Grid container spacing={1}>
//       <Grid item xs={12} align="center">
//         <Typography component="h4" variant="h4">
//           What is House Party?
//         </Typography>
//       </Grid>
//       <Grid item xs={12} align="center">
//         <Typography variant="body1">
//           {page === pages.JOIN ? joinInfo() : createInfo()}
//         </Typography>
//       </Grid>
//       <Grid item xs={12} align="center">
//         <IconButton
//           onClick={() => {
//             page === pages.CREATE ? setPage(pages.JOIN) : setPage(pages.CREATE);
//           }}
//         >
//           {page === pages.CREATE ? (
//             <NavigateBeforeIcon />
//           ) : (
//             <NavigateNextIcon />
//           )}
//         </IconButton>
//       </Grid>
//       <Grid item xs={12} align="center">
//         <Button color="secondary" variant="contained" to="/" component={Link}>
//           Back
//         </Button>
//       </Grid>
//     </Grid>
//   );
// }


import React, { useState } from "react";
import { Grid, Button, Typography, IconButton } from "@mui/material";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Link } from "react-router-dom";

const pages = {
  JOIN: "pages.join",
  CREATE: "pages.create",
};

const Info = () => {
  const [page, setPage] = useState(pages.JOIN);

  const joinInfo = () => "Join page";
  const createInfo = () => "Create page";

  return (
    <Grid container spacing={1}>
      <Grid item xs={12} align="center">
        <Typography component="h4" variant="h4">
          What is House Party?
        </Typography>
      </Grid>
      <Grid item xs={12} align="center">
        <Typography variant="body1">
          {page === pages.JOIN ? joinInfo() : createInfo()}
        </Typography>
      </Grid>
      <Grid item xs={12} align="center">
        <IconButton onClick={() => setPage(page === pages.CREATE ? pages.JOIN : pages.CREATE)}>
          {page === pages.CREATE ? <NavigateBeforeIcon /> : <NavigateNextIcon />}
        </IconButton>
      </Grid>
      <Grid item xs={12} align="center">
        <Button color="secondary" variant="contained" to="/" component={Link}>
          Back
        </Button>
      </Grid>
    </Grid>
  );
};

export default Info;
