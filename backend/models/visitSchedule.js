module.exports = (sequelize, DataTypes) => {
  const VisitSchedule = sequelize.define(
    "visitschedules",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
        primaryKey: true,
      },
      placeId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      bestStartTime: {
        type: DataTypes.STRING,
      },
      bestEndTime: {
        type: DataTypes.STRING,
      },
    },
    {
      freezeTableName: true,
      timestamps: true,
    }
  );

  return VisitSchedule;
};
