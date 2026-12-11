import { Link } from "react-router";
import { Box, Typography } from "@mui/material";

function Footer() {
  return (
    <Box
      component="footer"
      sx={{ bgcolor: "#fff", borderTop: "1px solid #e5e9e6", mt: "auto" }}
    >
      <Box
        sx={{
          maxWidth: 1200,
          mx: "auto",
          px: { xs: 2, sm: 3 },
          py: 3.5,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            gap: { xs: 1, sm: 2 },
          }}
        >
          <Link
            to="/"
            style={{
              fontWeight: 800,
              fontSize: "1.05rem",
              letterSpacing: "-0.04em",
              color: "#17231f",
              textDecoration: "none",
            }}
          >
            My Blog<span style={{ color: "#2563EB" }}>.</span>
          </Link>
          <Typography variant="body2" sx={{ color: "#77817c" }}>
            &copy; {new Date().getFullYear()} My Blog. All rights reserved.
          </Typography>
        </Box>

        <Box component="nav" aria-label="Footer navigation">
          <Box
            component="ul"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 2.5, sm: 3 },
              m: 0,
              p: 0,
              listStyle: "none",
              fontSize: "0.84rem",
              fontWeight: 550,
            }}
          >
            {[
              ["Privacy", "/privacy"],
              ["Terms", "/terms"],
              ["Contact", "/contact"],
            ].map(([label, to]) => (
              <li key={label}>
                <Link
                  to={to}
                  style={{
                    color: "#68746d",
                    textDecoration: "none",
                  }}
                >
                  {label}
                </Link>
              </li>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export { Footer };
